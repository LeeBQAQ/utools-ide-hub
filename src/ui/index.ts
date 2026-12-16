import type { HubBridge, Lifecycle, SettingsView, SettingsV1, HistorySource, SourceReport, IdeInstallation, ProjectItem, HubSearch, Version, InstallationPreviewView, Result, ScanDiagnostic } from "../host/utools/contracts";

declare const __IDE_HUB_DIAGNOSTICS__:boolean;
const UI_PERF_ENABLED:boolean=typeof __IDE_HUB_DIAGNOSTICS__!=="undefined"&&__IDE_HUB_DIAGNOSTICS__;
function el<T extends HTMLElement>(id:string):T{const node=document.getElementById(id);if(!node)throw Error("Missing UI element: "+id);return node as T;}
function make<K extends keyof HTMLElementTagNameMap>(tag:K,value?:string,cls?:string):HTMLElementTagNameMap[K]{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node;}
function btn(label:string,fn:()=>void,disabled=false,cls?:string):HTMLButtonElement{const b=make("button",label,cls);b.type="button";b.disabled=disabled;b.addEventListener("click",fn);return b;}
function option(value:string,label:string):HTMLOptionElement{const o=make("option",label);o.value=value;return o;}
const bridge:HubBridge|undefined=window.ideHub;
const products=bridge?.products()??[];
const name=(id:string)=>products.find(p=>p.id===id)?.name??id;
const version=(v:Version)=>v==="unknown"?"版本未知":v.major+"."+v.minor+"."+v.patch+(v.revision===undefined?"":"."+v.revision)+(v.channel==="eap"?" EAP":"");
const date=(v:number|null|undefined)=>v==null||!Number.isFinite(v)||v>8.64e15?"时间未知":new Date(v).toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
const copy=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
const q=el<HTMLInputElement>("query"),productFilter=el<HTMLSelectElement>("product-filter"),hideMissing=el<HTMLInputElement>("hide-missing"),list=el<HTMLUListElement>("project-list"),dialog=el<HTMLDialogElement>("modal");
let uiEnterAt=performance.now(),firstVisible=false,firstSearch=true,uiLogCount=0;
function uiPerf(stage:string,start:number,metrics:Readonly<Record<string,number|boolean>>={}):void{if(!UI_PERF_ENABLED||uiLogCount++>=100)return;try{console.info("[IDEHub:perf] "+JSON.stringify({stage,ms:Math.round(Math.max(0,performance.now()-start)*100)/100,session:lifecycle.session,...metrics}));}catch{/* diagnostics only */}}
let lifecycle:Lifecycle={active:false,feature:"openProjects",session:0,ready:false};
let page:"projects"|"settings"="projects",snapshot:HubSearch|undefined,selectedId:string|undefined,limit=100,renderKey="",settingsKey="";
let current:SettingsView|undefined,draft:SettingsV1|undefined,dirty=false,busy=false;
let sources:readonly SourceReport[]=[],installations:readonly IdeInstallation[]=[];
let discardedDraft=false;
let poll:number|undefined,queryTimer:number|undefined,modalResolve:((value:string|null)=>void)|undefined;
const errorText:Readonly<Record<string,string>>={
  PROJECT_HISTORY_CHANGED:"所选项目已不在当前启用的历史来源中。",LAUNCH_HISTORY_UNAVAILABLE:"无法读取当前项目的历史来源，请检查来源配置。",LAUNCH_INSTALLATION_UNAVAILABLE:"无法确认当前 IDE 安装，请检查路径设置。",INSTALLATION_CHOICE_REQUIRED:"请选择要使用的 IDE。",
  HOST_UNAVAILABLE:"宿主不可用，请通过 uTools 开发者工具进入。",HOST_INITIALIZATION_FAILED:"宿主初始化失败。",REFRESH_FAILED:"扫描失败，请重试。",
  INVALID_ARGUMENT:"参数无效。",UNSUPPORTED_PATH:"不支持的本地路径。",STALE_SELECTION:"当前选择已过期，请重新选择。",STALE_SETTINGS:"设置已变化，请重新加载。",
  BUSY:"另一项操作正在进行。",SETTINGS_READ_ONLY:"设置处于只读保护状态。",SETTINGS_CORRUPT:"设置文件损坏，请确认是否清理。",SETTINGS_VERSION_UNSUPPORTED:"设置版本不受支持，禁止覆盖。",
  SETTINGS_CONFLICT:"设置被其他进程修改，请重新进入插件。",SETTINGS_SAVE_UNCERTAIN:"保存结果不确定，已停止后续写入。",SETTINGS_SAVE_FAILED:"保存失败，原设置保留。",
  SETTINGS_SCHEMA_UNDETERMINED:"无法识别配置版本；请在插件外备份后处理，不允许覆盖。",SETTINGS_ENCODING_INVALID:"设置编码无效，禁止覆盖。",SETTINGS_ROOT_CHANGED:"设置目录身份已变化，请关闭并重新打开插件实例。",SETTINGS_RECOVERY_PENDING:"上一写入操作尚未结束，请稍后重新进入。",LAUNCH_ACCEPTANCE_UNKNOWN:"启动结果不确定，请检查 IDE 后再重试。",IO_TERMINATION_UNCONFIRMED:"系统查询进程未确认结束，请重新进入或重启宿主。",
  SOURCE_SELECTION_REQUIRED:"请通过文件对话框选择历史文件。",SOURCE_DUPLICATE:"历史来源重复。",INSTALL_RECONFIRM_REQUIRED:"IDE 路径对应的文件身份已变化，请重新确认。",INSTALL_CONFIRMATION_REQUIRED:"请在设置中确认 IDE 可执行路径。",
  INSTALLATION_SELECTION_STALE:"启动器候选已过期，请等待当前发现完成后重新选择。",INSTALLATION_UNAVAILABLE:"没有可用的已确认 IDE，请在设置中确认路径。",INSTALL_INVALID:"所选目录没有有效的 IDE 可执行路径。",PROJECT_UNAVAILABLE:"项目目录不可用。",
  LAUNCH_REVIEW_REQUIRED:"当前版本暂未开放项目启动。",LAUNCH_FAILED:"启动请求失败。"
};
function message(text:string,isError=false):void{const p=el("message");p.textContent=text;p.classList.toggle("error",isError);p.hidden=!text;}
function cleanupNote(value:string):string{return value.includes("[SETTINGS_TEMP_CLEANUP_FAILED]")?"；临时文件清理失败，请勿自动删除其他文件。":"";}
function launchDiagnostic(value:string):string{const marker=value.match(/\[LAUNCH_[A-Z0-9_]+(?::[A-Z0-9_]+(?::-?\d{1,5})?)?\]/);return marker?" "+marker[0]:"";}
function report(result:Result<unknown>):boolean{if(result.ok)return true;message((errorText[result.error.code]??"操作未完成。")+" ["+result.error.code+"]"+(result.error.code==="LAUNCH_FAILED"?launchDiagnostic(result.error.message):"")+cleanupNote(result.error.message),true);return false;}
function active(session=lifecycle.session):boolean{return lifecycle.active&&lifecycle.ready&&lifecycle.session===session;}
function stopPolling():void{if(poll!==undefined){window.clearInterval(poll);poll=undefined;}if(queryTimer!==undefined){window.clearTimeout(queryTimer);queryTimer=undefined;}}
function startPolling():void{if(!active()||poll!==undefined)return;poll=window.setInterval(()=>tick(),400);}
function renderHostStatus():void{
  const host=el("host-state"),mode=el("project-mode"),info=bridge?.info();
  const ready=lifecycle.active&&lifecycle.ready&&!lifecycle.error&&!!info;
  host.textContent=lifecycle.error?(errorText[lifecycle.error]??lifecycle.error):!lifecycle.active?"等待进入 uTools 插件…":!lifecycle.ready?"正在初始化本地设置…":(info?.release?"正式版":info?.launchEnabled?"V05 验收":info?.settingsWriteEnabled?"V04 验收":"工程预览")+" · "+(info?.settingsWriteEnabled?"设置可写":"设置只读")+" · "+(info?.launchEnabled?"启动可用":"当前版本暂未开放项目启动");
  host.hidden=page==="projects"&&ready;
  mode.textContent=ready&&info&&!info.release?(info.launchEnabled?"V05":info.settingsWriteEnabled?"V04":"只读预览"):"";
  mode.title=ready?host.textContent:"";
}
function switchPage(next:"projects"|"settings"):void{
  page=next;document.body.classList.toggle("project-view",next==="projects");el("projects-page").hidden=next!=="projects";el("settings-page").hidden=next!=="settings";
  el("project-tools").hidden=next!=="projects";renderHostStatus();
  for(const [id,on] of [["nav-projects",next==="projects"],["nav-settings",next==="settings"]] as const){const node=el(id);if(on)node.setAttribute("aria-current","page");else node.removeAttribute("aria-current");}
  if(next==="projects"){renderKey="";readSearch();q.focus();}
  else{settingsKey="";readSearch();loadSettings(false);renderSettings(true);}
}
function setBusy(value:boolean):void{busy=value;updateButtons();}
async function task<T>(fn:()=>Promise<Result<T>>,onSuccess:(v:T)=>void):Promise<void>{
  if(busy||!active())return;
  const session=lifecycle.session;setBusy(true);message("");
  try{const result=await fn();if(!active(session))return;if(result.ok)onSuccess(result.value);else{report(result);if(result.error.code==="SETTINGS_CONFLICT"||result.error.code==="SETTINGS_SAVE_UNCERTAIN"||result.error.code==="STALE_SETTINGS")loadSettings(true);}}
  catch{if(active(session))message("操作失败。",true);}
  finally{if(lifecycle.session===session){setBusy(false);renderSettings(true);renderSelection();}}
}
function scanText(s:HubSearch):string{
  const p=s.progress;
  return (p.status==="scanning"?"正在扫描…":p.status==="completed"?"扫描完成":p.status==="failed"?"扫描存在失败或部分结果":"等待扫描")+" · 成功 "+p.succeeded+" / 失败 "+p.failed+" / 待处理 "+p.pending+" · 安装发现 "+({complete:"完成",partial:"部分成功",failed:"失败",cancelled:"取消",pending:"等待"}[s.installationStatus])+" · 展示快照安装 "+({complete:"完成",partial:"部分成功",failed:"失败",cancelled:"取消",pending:"等待"}[s.snapshotInstallationStatus])+(s.fromDiskCache?" · 本地展示缓存":s.stale?" · 上次项目记录":"");
}
function readSearch():void{
  if(!bridge||!active())return;
  const searchAt=performance.now();
  const result=bridge.search(q.value,{hideMissing:hideMissing.checked,...(productFilter.value?{productId:productFilter.value}:{})});
  if(!result.ok){report(result);return;}
  const previous=selected(),wasCached=snapshot?.fromDiskCache===true;
  snapshot=result.value;
  if(wasCached&&!snapshot.fromDiskCache&&previous){
    const matches=snapshot.projects.filter(p=>p.productId===previous.productId&&p.canonicalPath===previous.canonicalPath);
    if(matches.length===1){selectedId=matches[0]!.id;renderKey="";}
  }
  if(firstSearch){firstSearch=false;uiPerf("ui.firstSearch",searchAt,{projects:snapshot.projects.length,diskCache:snapshot.fromDiskCache===true});}
  const status=scanText(snapshot);
  const scan=el("scan-status");
  const scanning=snapshot.progress.status==="scanning";
  const failed=snapshot.progress.status==="failed"||snapshot.progress.failed>0||["partial","failed","cancelled"].includes(snapshot.installationStatus);
  const scanParts:string[]=[];
  if(scanning)scanParts.push("后台扫描中…");
  if(failed)scanParts.push("扫描异常");
  scan.textContent=scanParts.join(" · ");
  scan.classList.toggle("status-warn",failed);
  scan.title=status;el("settings-progress").textContent=status;el("diagnostics-summary").textContent=({scanning:"扫描中",completed:"扫描完成",failed:"存在异常",idle:"等待扫描"} as const)[snapshot.progress.status];
  if(page==="projects"){
    const renderAt=performance.now();renderProjects();
    if(!firstVisible&&snapshot.projects.length){firstVisible=true;const session=lifecycle.session,projects=snapshot.projects.length,diskCache=snapshot.fromDiskCache===true,enteredAt=uiEnterAt;
      uiPerf("ui.firstRowsRender",renderAt,{projects,diskCache});uiPerf("ui.firstRowsSinceEnter",enteredAt,{projects,diskCache});
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(active(session))uiPerf("ui.firstRowsFrame",enteredAt,{projects,diskCache});}));
    }
  }
  if(page==="settings")renderDiagnostics();
}
function selected():ProjectItem|undefined{return snapshot?.projects.find(p=>p.id===selectedId);}
function availability(p:ProjectItem):string{return p.availability==="exists"?(snapshot?.stale?"上次目录可用":"目录可用"):p.availability==="missing"?(snapshot?.stale?"上次目录缺失":"目录已缺失"):"状态未知"+(p.availabilityReason?" · "+p.availabilityReason:"");}
function launchReason(p:ProjectItem):string{
  if(!bridge?.info().launchEnabled){
    if(!p.installationIds.length&&!snapshot?.stale)return "无已确认的 IDE 可执行路径，请前往设置。";
    return "当前版本暂未开放项目启动。";
  }
  if(p.availability==="missing"&&!snapshot?.stale)return "目录曾不可用，打开时重新校验。";
  if(p.defaultInstallationId&&!snapshot?.stale)return "已匹配默认 IDE。";
  return "打开时独立校验项目和 IDE。";
}
// Original text markers, not third-party logos or image assets.
const productMarkers:Readonly<Record<string,string>>=Object.freeze({idea:"IJ",pycharm:"PY",clion:"CL",goland:"GO",webstorm:"WS",phpstorm:"PH",rider:"RD",datagrip:"DG",rubymine:"RM","android-studio":"AS"});
function renderProjects():void{
  if(!snapshot)return;
  const projects=snapshot.projects;
  const selectionMissing=!projects.some(p=>p.id===selectedId);
  const ensureSelectionVisible=renderKey===""||selectionMissing;
  if(selectionMissing)selectedId=projects[0]?.id;
  let idx=projects.findIndex(p=>p.id===selectedId);
  if(idx>=limit)limit=Math.ceil((idx+1)/100)*100;
  const visible=projects.slice(0,limit);
  const key=JSON.stringify([snapshot.generation,snapshot.stale,visible]);
  el("project-count").textContent=projects.length+" 个项目";
  el("more").hidden=visible.length>=projects.length;
  const empty=el("empty-projects");empty.hidden=projects.length>0;
  empty.textContent=snapshot.progress.status==="scanning"?"正在读取历史来源…":snapshot.stale?"暂无可用结果，请重试扫描。":"未找到匹配项目。可调整筛选或在设置中添加来源。";
  if(key!==renderKey){
    renderKey=key;const focused=list.contains(document.activeElement);const scroll=list.scrollTop;
    const existing=new Map(Array.from(list.children).flatMap(row=>{const button=row.querySelector<HTMLButtonElement>("button[data-project]");return button?.dataset.project?[[button.dataset.project,{row,button}] as const]:[];}));
    let position=0;
    for(const p of visible){
      const previous=existing.get(p.id);
      const row=previous?.row??make("li"),button=previous?.button??make("button",undefined,"project-row");button.type="button";button.dataset.project=p.id;button.tabIndex=p.id===selectedId?0:-1;button.setAttribute("aria-pressed",String(p.id===selectedId));
      const marker=make("span",productMarkers[p.productId]??"ID","project-marker");marker.setAttribute("aria-hidden","true");marker.dataset.product=Object.hasOwn(productMarkers,p.productId)?p.productId:"other";
      const body=make("span",undefined,"project-body");body.append(make("span",p.displayName,"project-title"),make("span",p.displayPath,"project-path"));
      button.title=p.displayName+"\n"+p.displayPath+"\n"+name(p.productId)+" · "+date(p.lastActivityAt)+" · "+availability(p);
      button.setAttribute("aria-label",p.displayName+" · "+name(p.productId)+" · "+p.displayPath+" · "+date(p.lastActivityAt)+" · "+availability(p));
      button.replaceChildren(marker,body);
      if(!previous){button.addEventListener("click",()=>{selectedId=p.id;renderProjects();focusSelected();});button.addEventListener("dblclick",()=>{selectedId=p.id;void openSelected();});row.append(button);}
      existing.delete(p.id);
      if(list.children[position]!==row)list.insertBefore(row,list.children[position]??null);
      position++;
    }
    for(const {row} of existing.values())row.remove();
    list.scrollTop=scroll;if(focused)focusSelected();
  }
  for(const b of Array.from(list.querySelectorAll<HTMLButtonElement>("button[data-project]"))){const on=b.dataset.project===selectedId;b.tabIndex=on?0:-1;b.setAttribute("aria-pressed",String(on));}
  if(ensureSelectionVisible&&selectedId)revealSelected();
  renderSelection();
}
function revealSelected():HTMLButtonElement|undefined{
  const b=Array.from(list.querySelectorAll<HTMLButtonElement>("button[data-project]")).find(x=>x.dataset.project===selectedId);
  if(!b||!list.clientHeight)return b;
  // Scroll only the list; preserve its small top/bottom breathing room.
  const bounds=list.getBoundingClientRect(),row=b.getBoundingClientRect();
  const top=bounds.top+list.clientTop+4,bottom=bounds.top+list.clientTop+list.clientHeight-4;
  if(row.top<top)list.scrollTop+=row.top-top;
  else if(row.bottom>bottom)list.scrollTop+=row.bottom-bottom;
  return b;
}
function focusSelected():void{
  revealSelected()?.focus({preventScroll:true});
}
function move(delta:number):void{
  if(!snapshot?.projects.length)return;
  const i=snapshot.projects.findIndex(p=>p.id===selectedId),n=Math.max(0,Math.min(snapshot.projects.length-1,i+delta));
  selectedId=snapshot.projects[n]?.id;renderProjects();
  const b=revealSelected();if(list.contains(document.activeElement))b?.focus({preventScroll:true});
}
function renderSelection():void{
  const p=selected();el("selection").hidden=!p;if(!p)return;
  const reason=el("selection-reason");
  reason.textContent=name(p.productId)+" · "+launchReason(p);
  reason.title=p.displayName+"\n"+p.displayPath+"\n"+date(p.lastActivityAt)+" · "+availability(p)+"\n"+launchReason(p);
  el("selection").setAttribute("aria-label","当前选中项目："+p.displayName);
  const launch=el<HTMLButtonElement>("launch"),choose=el<HTMLButtonElement>("choose-launch");
  const enabled=bridge?.info().launchEnabled===true;
  launch.textContent=enabled?"打开项目":!p.installationIds.length&&!snapshot?.stale?"配置路径":"打开项目";
  launch.title=launchReason(p);
  // Scan state and cached availability are display evidence, never UI launch gates.
  // The host independently validates the selected project and authorized IDE.
  launch.disabled=busy||!active()||!enabled&&(!!snapshot?.stale||!!p.installationIds.length);
  choose.disabled=busy||!active()||!enabled&&(!!snapshot?.stale||!p.installationIds.length||p.availability!=="exists");
}
function modal(title:string,body:HTMLElement,confirmLabel="确认",value:()=>string=()=>"yes"):Promise<string|null>{
  if(dialog.open)return Promise.resolve(null);
  el("modal-title").textContent=title;el("modal-body").replaceChildren(body);
  return new Promise(resolve=>{
    modalResolve=resolve;
    el("modal-actions").replaceChildren(btn("取消",()=>dialog.close()),btn(confirmLabel,()=>dialog.close(value()),false,"primary"));
    dialog.returnValue="";dialog.showModal();
  });
}
dialog.addEventListener("close",()=>{const resolve=modalResolve;modalResolve=undefined;resolve?.(dialog.returnValue||null);});
async function confirm(title:string,text:string):Promise<boolean>{return await modal(title,make("p",text))==="yes";}
async function chooseProduct(title:string):Promise<string|null>{
  const body=make("div"),select=make("select");select.setAttribute("aria-label","IDE 产品");
  for(const p of products)select.append(option(p.id,p.name));body.append(make("p","请选择对应 IDE 产品。"),select);
  return modal(title,body,"继续",()=>select.value);
}
async function openSelected(explicit=false):Promise<void>{
  const b=bridge;if(!b||busy||!active()||dialog.open)return;
  const p=selected(),s=snapshot,session=lifecycle.session;if(!p||!s)return;
  if(!b.info().launchEnabled){
    if(!p.installationIds.length&&!s.stale){switchPage("settings");message("请先确认相应 IDE 的可执行路径。");return;}
    if(!explicit||s.stale||p.availability!=="exists"){message("当前版本暂未开放项目启动。");return;}
    const response=b.listSnapshotInstallations(s.generation);if(!response.ok){report(response);return;}
    const candidates=response.value.filter(i=>p.installationIds.includes(i.id)&&i.productId===p.productId&&i.validationStatus==="verified");
    if(!candidates.length){message("没有可用的已确认 IDE。",true);return;}
    const body=make("div"),select=make("select");select.setAttribute("aria-label","选择 IDE");
    for(const i of candidates)select.append(option(i.id,name(i.productId)+" "+version(i.version)+" · "+i.installRoot));
    body.append(make("p","选择用于打开 "+p.displayName+" 的 IDE。"),select);
    if(await modal("选择 IDE",body,"确认选择",()=>select.value)&&active(session))message("已选择 IDE，当前版本暂未开放项目启动。");
    return;
  }
  await task<"opened"|"cancelled">(async()=>{
    message("正在打开项目…");
    const result=await b.prepareLaunch(s.generation,p.id,explicit);
    if(!result.ok)return result;
    const prepared=result.value;
    try{
      if(!active(session))return {ok:true,value:"cancelled"};
      let id:string|undefined;
      if(explicit||!prepared.project.defaultInstallationId){
        const body=make("div"),select=make("select");select.setAttribute("aria-label","选择 IDE");
        for(const i of prepared.installations)select.append(option(i.id,name(i.productId)+" "+version(i.version)+" · "+i.installRoot));
        body.append(make("p","选择用于打开 "+prepared.project.displayName+" 的 IDE。"),select);
        const choice=await modal("选择 IDE",body,"打开",()=>select.value);
        if(!choice||!active(session))return {ok:true,value:"cancelled"};
        id=choice;
      }
      if(!active(session))return {ok:true,value:"cancelled"};
      const opened=await b.launchPrepared(prepared.token,id);
      return opened.ok?{ok:true,value:"opened"}:opened;
  }finally{if(active(session))b.cancelPreparedLaunch(prepared.token);}
  },result=>message(result==="opened"?"已提交启动请求，请确认 IDE 是否打开。":""));
}
function loadSettings(force:boolean):void{
  if(!bridge||!active())return;
  const result=bridge.getSettings();if(!result.ok){report(result);return;}
  if(force||!current||!dirty){const first=!current;current=result.value;draft=copy(current.settings);dirty=false;if(first)hideMissing.checked=current.settings.hideMissing;}
  else if(current.revision!==result.value.revision){message("设置已变化，请放弃草稿并重新加载。",true);}
  const src=bridge.listSources(),ins=bridge.listInstallations();if(src.ok)sources=src.value;if(ins.ok)installations=ins.value;
}
function mark(next:SettingsV1):void{draft=next;dirty=true;settingsKey="";renderSettings(true);}
function sourceRows():readonly {source:HistorySource;report?:SourceReport}[]{
  const rows=new Map<string,{source:HistorySource;report?:SourceReport}>();
  for(const r of sources){if(r.source.origin==="manual"&&draft&&!draft.manualSources.some(s=>s.id===r.source.id))continue;rows.set(r.source.id,{source:r.source,report:r});}
  for(const source of draft?.manualSources??[]){const previous=rows.get(source.id);rows.set(source.id,{source,...(previous?.report?{report:previous.report}:{})});}
  return [...rows.values()].sort((a,b)=>name(a.source.productId).localeCompare(name(b.source.productId))||a.source.xmlPath.localeCompare(b.source.xmlPath));
}
function setSource(source:HistorySource,enabled:boolean,preferred?:string):void{
  if(!draft)return;
  const disabled=new Set(draft.disabledSourceIds);if(enabled)disabled.delete(source.id);else disabled.add(source.id);
  let manual=draft.manualSources.filter(s=>s.id!==source.id);
  if(source.origin==="manual"||preferred){const {preferredInstallationId:_previous,...rest}=source;manual=[...manual,{...rest,origin:"manual",enabled,...(preferred?{preferredInstallationId:preferred}:{})}];}
  mark({...draft,manualSources:manual,disabledSourceIds:[...disabled]});
}
function chooseOptions(productId:string,selectedValue:string|undefined):HTMLSelectElement{
  const select=make("select");select.append(option("","自动匹配"));
  const eligible=installations.filter(i=>i.productId===productId&&i.validationStatus==="verified");
  for(const i of eligible)select.append(option(i.id,version(i.version)+" · "+i.installRoot));
  if(selectedValue&&!eligible.some(i=>i.id===selectedValue))select.append(option(selectedValue,"原偏好已失效（保留或重新选择）"));
  select.value=selectedValue??"";return select;
}
const bindingKey=(i:{productId:string;installRoot:string})=>JSON.stringify([i.productId,i.installRoot]);
function hasManualBinding(i:{productId:string;installRoot:string}):boolean{return !!draft?.manualInstallations.some(b=>bindingKey(b)===bindingKey(i));}
function diagnosticLine(d:ScanDiagnostic):HTMLElement{return make("p",(errorText[d.code]??d.sanitizedMessage)+" ["+d.code+"]"+(d.count===undefined?"":" ×"+d.count)+cleanupNote(d.sanitizedMessage),"muted");}
function renderDiagnostics():void{
  if(page!=="settings")return;
  const box=el("diagnostics"),fragment=document.createDocumentFragment();
  for(const d of snapshot?.diagnostics??[])fragment.append(diagnosticLine(d));
  for(const i of installations.filter(i=>i.validationStatus==="invalid"))fragment.append(make("p","无效 IDE 路径 · "+name(i.productId)+" · "+i.discoverySource+" · "+i.installRoot,"muted"));
  if(!fragment.childNodes.length)fragment.append(make("p","当前无全局诊断。","muted"));
  box.replaceChildren(fragment);
}
function renderSettings(force=false):void{
  if(page!=="settings"||!draft||!current)return;
  const key=JSON.stringify([current.revision,current.writable,current.resettable,draft,sources,installations,busy,snapshot?.installationStatus,snapshot?.installationChoicesReady]);
  if(!force&&(key===settingsKey||snapshot?.installationChoicesReady===true&&el("settings-page").contains(document.activeElement)&&document.activeElement instanceof HTMLSelectElement))return;settingsKey=key;
  const enabled=current.writable&&!busy&&active();
  const choicesEnabled=enabled&&snapshot?.installationChoicesReady===true;
  el("dirty-state").textContent=dirty?"有未保存修改":"已保存";
  el("settings-status").textContent=current.diagnostic?(errorText[current.diagnostic.code]??current.diagnostic.sanitizedMessage)+" ["+current.diagnostic.code+"]":current.writable?"设置保存在插件专属本地目录。":"设置只读。";
  const srcBox=el("sources"),srcFrag=document.createDocumentFragment();
  const rows=sourceRows();
  el("sources-summary").textContent=rows.length+" 项";
  for(const {source,report:r} of rows){
    const row=make("article",undefined,"setting-item");
    row.append(make("strong",name(source.productId)+" · "+version(source.version)+" · "+(source.origin==="manual"?"手工":"自动")),make("p",source.xmlPath,"muted"));
    const state=r?({pending:"等待",succeeded:"成功",failed:"失败",disabled:"禁用",absent:"不存在"}[r.status]+" · "+r.records+" 条"+(r.scannedAt?" · "+date(r.scannedAt):"")):"待扫描";
    row.append(make("p",state,"muted"));for(const d of r?.diagnostics??[])row.append(diagnosticLine(d));
    const actions=make("div",undefined,"item-actions source-actions"),label=make("label",undefined,"check"),check=make("input");check.type="checkbox";check.checked=(source.origin==="auto"||source.enabled)&&!draft.disabledSourceIds.includes(source.id);check.disabled=!enabled;label.append(check,document.createTextNode("启用"));
    const pair=chooseOptions(source.productId,source.preferredInstallationId);pair.setAttribute("aria-label","来源启动器配对");pair.disabled=!choicesEnabled;
    check.addEventListener("change",()=>setSource(source,check.checked,pair.value||undefined));pair.addEventListener("change",()=>setSource(source,check.checked,pair.value||undefined));actions.append(label,pair);
    if(source.origin==="manual")actions.append(btn("移除手工来源",()=>{if(!draft)return;mark({...draft,manualSources:draft.manualSources.filter(s=>s.id!==source.id),disabledSourceIds:draft.disabledSourceIds.filter(id=>id!==source.id)});},!enabled));
    row.append(actions);srcFrag.append(row);
  }
  if(!srcFrag.childNodes.length)srcFrag.append(make("p","暂无历史来源。","muted"));srcBox.replaceChildren(srcFrag);
  const instBox=el("installations"),instFrag=document.createDocumentFragment();
  if(!snapshot?.installationChoicesReady)instFrag.append(make("p","当前启动器候选尚不可用于选择，旧候选仅供查看。仍可撤销已保存的路径确认或手工检查已有 IDE 目录。","muted"));
  const candidates=installations.filter(i=>i.validationStatus!=="invalid");
  const invalidCount=installations.length-candidates.length;
  const waiting=candidates.filter(i=>(i.validationStatus==="needsConfirmation"||i.validationStatus==="verified"&&!hasManualBinding(i))&&!!i.rootIdentity&&!!i.launcherIdentity).length;
  el("installations-summary").textContent=candidates.length+" 项 · "+waiting+" 待确认";
  // Merge only the exact product/root binding used by settings. Rendering must
  // never transfer authorization by path alias or infer trust from saved data.
  const remaining=new Map(draft.manualInstallations.map(b=>[bindingKey(b),b]));
  const revoke=(binding:SettingsV1["manualInstallations"][number])=>btn("撤销确认",()=>{if(!draft)return;mark({...draft,manualInstallations:draft.manualInstallations.filter(i=>bindingKey(i)!==bindingKey(binding))});},!enabled);
  for(const i of candidates){
    const row=make("article",undefined,"setting-item"),k=bindingKey(i),binding=remaining.get(k);
    remaining.delete(k);
    const pendingRevoke=!binding&&current.settings.manualInstallations.some(b=>bindingKey(b)===k);
    const verified=i.validationStatus==="verified";
    const status=pendingRevoke?"撤销待保存":verified?(binding?"已确认":"自动发现，待确认路径"):binding?"路径变化，需重新确认":"待确认";
    row.append(make("strong",name(i.productId)+" · "+version(i.version)),make("p",status,verified&&binding&&!pendingRevoke?"status-ok":"status-warn"),make("p","所在目录："+i.installRoot,"muted"),make("p","可执行路径："+i.launcherPath,"muted"));
    const actions=make("div",undefined,"item-actions");
    if((i.validationStatus==="needsConfirmation"||verified&&!binding)&&!pendingRevoke)actions.append(btn(verified?"确认路径":binding?"重新确认路径":"查看并确认路径",()=>void previewCandidate(i.id),!choicesEnabled||dirty));
    if(binding)actions.append(revoke(binding));
    if(pendingRevoke)row.append(make("p","保存设置后生效；不会卸载 IDE。","muted"));
    if(actions.childNodes.length)row.append(actions);
    instFrag.append(row);
  }
  // Keep unmatched saved bindings visible for remediation, even if discovery
  // failed, the program was removed, or the allowed executable has changed.
  for(const binding of remaining.values()){
    const row=make("article",undefined,"setting-item"),actions=make("div",undefined,"item-actions");
    row.append(make("strong",name(binding.productId)),make("p","已保存路径确认 · 当前未发现有效候选","status-warn"),make("p","所在目录："+binding.installRoot,"muted"),make("p","可执行路径："+binding.launcherPath,"muted"));
    actions.append(revoke(binding));row.append(actions);instFrag.append(row);
  }
  if(!candidates.length&&!draft.manualInstallations.length)instFrag.append(make("p","暂无可执行路径候选。","muted"));
  if(invalidCount)instFrag.append(make("p","已隐藏 "+invalidCount+" 个无效路径候选，详见扫描诊断。","muted"));
  instBox.replaceChildren(instFrag);
  const defaults=el("defaults"),defFrag=document.createDocumentFragment();
  for(const p of products){
    if(!candidates.some(i=>i.productId===p.id)&&!draft.preferencesByProduct[p.id])continue;
    const row=make("label",undefined,"default-row"),select=chooseOptions(p.id,draft.preferencesByProduct[p.id]);select.disabled=!choicesEnabled;
    select.addEventListener("change",()=>{if(!draft)return;const pref={...draft.preferencesByProduct};if(select.value)pref[p.id]=select.value;else delete pref[p.id];mark({...draft,preferencesByProduct:pref});});row.append(make("span",p.name),select);defFrag.append(row);
  }
  if(!defFrag.childNodes.length)defFrag.append(make("p","确认 IDE 可执行路径后可设置默认启动器。","muted"));defaults.replaceChildren(defFrag);
  el("defaults-summary").textContent=Object.keys(draft.preferencesByProduct).length?Object.keys(draft.preferencesByProduct).length+" 项手动偏好":"自动匹配";
  const hide=el<HTMLInputElement>("default-hide-missing");hide.checked=draft.hideMissing;hide.disabled=!enabled;
  renderDiagnostics();updateButtons();
}
function updateButtons():void{
  const writable=!!current?.writable&&active()&&!busy;
  el<HTMLButtonElement>("refresh").disabled=!active()||busy||snapshot?.progress.status==="scanning";
  for(const id of ["add-source","save","discard","add-installation"])el<HTMLButtonElement>(id).disabled=id==="discard"?!dirty||busy:!writable||(id==="save"&&!dirty)||(id==="add-installation"&&dirty);
  el<HTMLButtonElement>("reset").disabled=!bridge?.info().settingsWriteEnabled||!active()||busy||!current?.resettable;
  el<HTMLButtonElement>("auto-sources").disabled=!writable||!draft?.manualSources.some(s=>!!s.preferredInstallationId);
  el<HTMLButtonElement>("auto-defaults").disabled=!writable||!draft||!Object.keys(draft.preferencesByProduct).length;
  el<HTMLButtonElement>("confirm-all").disabled=!writable||dirty||dialog.open||snapshot?.installationChoicesReady!==true||!installations.some(i=>(i.validationStatus==="needsConfirmation"||i.validationStatus==="verified"&&!hasManualBinding(i))&&!!i.rootIdentity&&!!i.launcherIdentity);
  renderSelection();
}
async function confirmPreview(preview:InstallationPreviewView,session:number):Promise<void>{
  if(!bridge||!current||!active(session))return;
  const i=preview.installation,body=make("div");
  body.append(make("p","仅确认你信任的现有 IDE 可执行路径。确认后可用于打开项目，不会安装软件。"),make("strong",name(i.productId)+" "+version(i.version)),make("p",i.installRoot),make("p",i.launcherPath));
  if(await modal("确认 IDE 可执行路径",body,"确认路径")!=="yes"||!active(session))return;
  const revision=current.revision;
  await task(()=>bridge.confirmInstallation(preview.token,true,revision),()=>{loadSettings(true);message("路径确认已保存，正在重新扫描。");startPolling();});
}
async function previewCandidate(id:string):Promise<void>{
  if(!bridge||dirty||busy||snapshot?.installationChoicesReady!==true)return;const session=lifecycle.session;
  let preview:InstallationPreviewView|undefined;
  await task(()=>bridge.previewCandidate(id),value=>{preview=value;});
  if(preview&&active(session))await confirmPreview(preview,session);
}
async function addInstallation():Promise<void>{
  if(!bridge||dirty||busy)return;const session=lifecycle.session,product=await chooseProduct("选择 IDE 可执行路径");if(!product||!active(session))return;
  let preview:InstallationPreviewView|null=null;
  await task(()=>bridge.chooseInstallation(product),value=>{preview=value;});
  if(preview&&active(session))await confirmPreview(preview,session);
}
function autoSources():void{
  if(!current?.writable||!draft||busy||!active())return;
  const manualSources=draft.manualSources.map(({preferredInstallationId:_old,...source})=>source);
  mark({...draft,manualSources});message("历史来源已全部设置为自动匹配，保存后生效。");
}
function autoDefaults():void{
  if(!current?.writable||!draft||busy||!active())return;
  mark({...draft,preferencesByProduct:{}});message("默认启动器已全部设置为自动匹配，保存后生效。");
}
async function confirmAll():Promise<void>{
  if(!bridge||!current?.writable||dirty||busy||!active()||dialog.open||snapshot?.installationChoicesReady!==true)return;
  // Snapshot only the currently displayed valid pending candidates; never add
  // candidates discovered later, or accept an identity changed during the batch.
  const session=lifecycle.session,base=current.revision;
  const pending=installations.filter(i=>(i.validationStatus==="needsConfirmation"||i.validationStatus==="verified"&&!hasManualBinding(i))&&!!i.rootIdentity&&!!i.launcherIdentity);
  if(!pending.length)return;
  const body=make("div");
  body.append(make("p","将依次核验以下 "+pending.length+" 个可执行路径，并逐项弹出系统确认。拒绝、超时、退出或路径变化将停止后续操作；已保存的确认仍保留。"));
  for(const i of pending)body.append(make("strong",name(i.productId)+" · "+version(i.version)),make("p",i.launcherPath));
  if(await modal("批量确认 IDE 可执行路径",body,"开始逐项确认")!=="yes"||!active(session)||busy||dirty||current?.revision!==base)return;
  let saved=0,skipped=0,reason="";setBusy(true);renderSettings(true);
  const same=(a:IdeInstallation,b:IdeInstallation)=>a.id===b.id&&a.productId===b.productId&&a.installRoot===b.installRoot&&a.launcherPath===b.launcherPath&&a.rootIdentity===b.rootIdentity&&a.launcherIdentity===b.launcherIdentity;
  try{
    for(const original of pending){
      if(!active(session))return;
      // Each successful confirmation invalidates the old round and triggers
      // refresh. Wait for a new current discovery; do not use old UI candidates.
      const deadline=performance.now()+60_000;
      let ready=false;
      while(active(session)&&performance.now()<deadline){
        const s=bridge.search("",{});if(!s.ok){reason=s.error.code;break;}
        if(s.value.installationChoicesReady){ready=true;break;}
        if(s.value.progress.status!=="scanning"){reason="INSTALLATION_SELECTION_STALE";break;}
        await new Promise<void>(resolve=>window.setTimeout(resolve,250));
      }
      if(!active(session))return;
      if(!ready){reason=reason||"等待路径发现超时";break;}
      const view=bridge.getSettings(),list=bridge.listInstallations();
      if(!view.ok||!list.ok||!view.value.writable){reason="设置或候选不可用";break;}
      const candidate=list.value.find(i=>i.id===original.id);
      if(!candidate||!same(candidate,original)||candidate.validationStatus==="invalid"){reason="INSTALLATION_SELECTION_STALE";break;}
      if(candidate.validationStatus==="verified"&&view.value.settings.manualInstallations.some(b=>bindingKey(b)===bindingKey(candidate))){skipped++;continue;}
      message("正在确认 "+name(candidate.productId)+"（"+(saved+skipped+1)+"/"+pending.length+"）");
      const preview=await bridge.previewCandidate(candidate.id);
      if(!active(session))return;
      if(!preview.ok){reason=preview.error.code;break;}
      if(!same(preview.value.installation,original)){reason="INSTALL_RECONFIRM_REQUIRED";break;}
      const result=await bridge.confirmInstallation(preview.value.token,true,view.value.revision);
      if(!active(session))return;
      if(!result.ok){reason=result.error.code;break;}
      saved++;loadSettings(true);readSearch();renderSettings(true);startPolling();
    }
  }catch{reason="操作失败";}
  finally{
    if(active(session)){loadSettings(true);readSearch();setBusy(false);renderSettings(true);startPolling();
      message("批量确认"+(reason?"已停止":"完成")+"：已保存 "+saved+" 项，已确认跳过 "+skipped+" 项，未处理 "+(pending.length-saved-skipped)+" 项"+(reason?"。"+(errorText[reason]??reason):"。"),!!reason);}
  }
}
async function addSource():Promise<void>{
  if(!bridge||!draft||busy)return;const session=lifecycle.session,product=await chooseProduct("添加历史来源");if(!product||!active(session))return;
  const result=bridge.chooseHistory(product);if(!result.ok){report(result);return;}if(!result.value||!draft)return;
  const source=result.value;mark({...draft,manualSources:[...draft.manualSources.filter(s=>s.id!==source.id),source],disabledSourceIds:draft.disabledSourceIds.filter(id=>id!==source.id)});
}
function tick():void{
  if(!active()){stopPolling();return;}
  readSearch();
  if(page==="settings"){loadSettings(false);renderSettings();}
  updateButtons();if(snapshot&&snapshot.progress.status!=="scanning")stopPolling();
}
async function refresh():Promise<void>{
  if(!bridge||!active()||busy)return;const session=lifecycle.session;message("");
  startPolling();
  try{const result=await bridge.refresh();if(active(session)){report(result);tick();}}
  catch{if(active(session))message("扫描失败。",true);}
}
for(const p of products)productFilter.append(option(p.id,p.name));
el("settings-page").addEventListener("focusout",()=>{const session=lifecycle.session;queueMicrotask(()=>{if(active(session)&&page==="settings"&&!(document.activeElement instanceof HTMLSelectElement))renderSettings();});});
el("nav-projects").addEventListener("click",()=>switchPage("projects"));
el("nav-settings").addEventListener("click",()=>switchPage("settings"));
el("refresh").addEventListener("click",()=>void refresh());
q.addEventListener("input",()=>{limit=100;if(queryTimer!==undefined)window.clearTimeout(queryTimer);queryTimer=window.setTimeout(()=>{queryTimer=undefined;readSearch();},100);});
productFilter.addEventListener("change",()=>{limit=100;readSearch();});hideMissing.addEventListener("change",()=>{limit=100;readSearch();});
el("more").addEventListener("click",()=>{limit+=100;renderProjects();});
el("launch").addEventListener("click",()=>void openSelected());el("choose-launch").addEventListener("click",()=>void openSelected(true));
el("add-source").addEventListener("click",()=>void addSource());el("add-installation").addEventListener("click",()=>void addInstallation());
el("auto-sources").addEventListener("click",autoSources);el("auto-defaults").addEventListener("click",autoDefaults);el("confirm-all").addEventListener("click",()=>void confirmAll());
el("default-hide-missing").addEventListener("change",()=>{if(draft)mark({...draft,hideMissing:el<HTMLInputElement>("default-hide-missing").checked});});
el("discard").addEventListener("click",()=>{loadSettings(true);renderSettings(true);message("已放弃未保存修改。");});
el("save").addEventListener("click",()=>{if(!bridge||!draft||!current||!dirty)return;const payload=JSON.stringify(draft),revision=current.revision;void task(()=>bridge.updateSettings(payload,revision),()=>{loadSettings(true);message("设置已保存，旧快照已失效，正在重新扫描。");startPolling();});});
el("reset").addEventListener("click",()=>{void(async()=>{if(!bridge||!current||busy)return;const session=lifecycle.session,revision=current.revision;if(await confirm("清理设置与缓存","这会将 IDE Hub 的本地设置恢复为默认值，移除手工来源、IDE 路径确认和偏好，并清空本地项目展示缓存。不会修改 IDE 历史文件或卸载软件。")&&active(session))await task(()=>bridge.resetSettings(true,revision),()=>{loadSettings(true);message("设置与展示缓存已清理。");startPolling();});})();});
document.addEventListener("keydown",event=>{
  if(dialog.open||!active()||event.isComposing)return;
  if(event.key==="Escape"){event.preventDefault();const session=lifecycle.session;void(async()=>{if(dirty&&!await confirm("离开设置","未保存修改将被丢弃，是否离开？"))return;if(bridge&&active(session))report(bridge.exit());})();return;}
  if(page!=="projects"||!(event.target===q||list.contains(event.target as Node)))return;
  if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();move(event.key==="ArrowDown"?1:-1);}
  else if(event.key==="Enter"&&!event.repeat){event.preventDefault();if(queryTimer!==undefined){window.clearTimeout(queryTimer);queryTimer=undefined;readSearch();}void openSelected();}
});
function onLifecycle(event:Lifecycle):void{
  const newEntry=event.active&&event.session!==lifecycle.session;
  if(newEntry){uiEnterAt=performance.now();firstVisible=false;firstSearch=true;uiLogCount=0;for(const group of Array.from(document.querySelectorAll<HTMLDetailsElement>(".settings-group")))group.open=false;}
  if(dirty)discardedDraft=true;
  stopPolling();if(dialog.open)dialog.close();lifecycle=event;busy=false;dirty=false;current=undefined;draft=undefined;settingsKey="";renderKey="";message("");
  if(newEntry)uiPerf("ui.enter",uiEnterAt);
  renderHostStatus();
  if(!event.active||!event.ready){updateButtons();return;}
  uiPerf("ui.readySinceEnter",uiEnterAt);
  const settingsAt=performance.now();loadSettings(true);uiPerf("ui.settingsView",settingsAt);
  const pageAt=performance.now();switchPage(event.feature==="manageSources"?"settings":"projects");uiPerf("ui.pageSwitch",pageAt);
  const info=bridge?.info();el("runtime").textContent=info?"Node "+info.node+" · Electron "+info.electron+" · "+info.platform+"/"+info.arch:"";
  if(discardedDraft){message("上一个宿主会话结束，未保存草稿已丢弃。");discardedDraft=false;}
  startPolling();updateButtons();
}
document.body.classList.add("project-view");
if(bridge){bridge.subscribe(onLifecycle);}else{el("host-state").textContent="当前是普通浏览器预览，未连接 uTools 宿主。";updateButtons();}
