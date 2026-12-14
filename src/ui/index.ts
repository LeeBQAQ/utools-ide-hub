import type { HubBridge, Lifecycle, SettingsView, SettingsV1, HistorySource, SourceReport, IdeInstallation, ProjectItem, HubSearch, Version, InstallationPreviewView, Result, ScanDiagnostic } from "../host/utools/contracts";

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
function uiPerf(stage:string,start:number,metrics:Readonly<Record<string,number|boolean>>={}):void{if(uiLogCount++>=100)return;try{console.info("[IDEHub:perf] "+JSON.stringify({stage,ms:Math.round(Math.max(0,performance.now()-start)*100)/100,session:lifecycle.session,...metrics}));}catch{/* diagnostics only */}}
let lifecycle:Lifecycle={active:false,feature:"openProjects",session:0,ready:false};
let page:"projects"|"settings"="projects",snapshot:HubSearch|undefined,selectedId:string|undefined,limit=100,renderKey="",settingsKey="";
let current:SettingsView|undefined,draft:SettingsV1|undefined,dirty=false,busy=false;
let sources:readonly SourceReport[]=[],installations:readonly IdeInstallation[]=[];
let discardedDraft=false;
let poll:number|undefined,queryTimer:number|undefined,modalResolve:((value:string|null)=>void)|undefined;
const errorText:Readonly<Record<string,string>>={
  HOST_UNAVAILABLE:"宿主不可用，请通过 uTools 开发者工具进入。",HOST_INITIALIZATION_FAILED:"宿主初始化失败。",REFRESH_FAILED:"扫描失败，请重试。",
  INVALID_ARGUMENT:"参数无效。",UNSUPPORTED_PATH:"不支持的本地路径。",STALE_SELECTION:"当前选择已过期，请重新选择。",STALE_SETTINGS:"设置已变化，请重新加载。",
  BUSY:"另一项操作正在进行。",SETTINGS_READ_ONLY:"设置处于只读保护状态。",SETTINGS_CORRUPT:"设置文件损坏，请确认是否清理。",SETTINGS_VERSION_UNSUPPORTED:"设置版本不受支持，禁止覆盖。",
  SETTINGS_CONFLICT:"设置被其他进程修改，请重新进入插件。",SETTINGS_SAVE_UNCERTAIN:"保存结果不确定，已停止后续写入。",SETTINGS_SAVE_FAILED:"保存失败，原设置保留。",
  SETTINGS_SCHEMA_UNDETERMINED:"无法识别配置版本；请在插件外备份后处理，不允许覆盖。",SETTINGS_ENCODING_INVALID:"设置编码无效，禁止覆盖。",SETTINGS_ROOT_CHANGED:"设置目录身份已变化，请关闭并重新打开插件实例。",SETTINGS_RECOVERY_PENDING:"上一写入操作尚未结束，请稍后重新进入。",PROJECT_IDENTITY_CHANGED:"项目目录身份已变化，请刷新后重新选择。",UNSUPPORTED_LAUNCH_VOLUME:"当前启动仅支持已验证的固定 NTFS 卷。",LAUNCH_ACCEPTANCE_UNKNOWN:"启动结果不确定，请检查 IDE 后再重试。",IO_TERMINATION_UNCONFIRMED:"系统查询进程未确认结束，请重新进入或重启宿主。",
  SOURCE_SELECTION_REQUIRED:"请通过文件对话框选择历史文件。",SOURCE_DUPLICATE:"历史来源重复。",INSTALL_RECONFIRM_REQUIRED:"安装身份已变化，请重新确认。",
  INSTALLATION_UNAVAILABLE:"没有可用的已确认安装。",INSTALL_INVALID:"所选目录不是有效的 IDE 安装。",PROJECT_UNAVAILABLE:"项目目录不可用。",
  LAUNCH_REVIEW_REQUIRED:"真实 IDE 启动待联合安全审查与隔离验证。",LAUNCH_FAILED:"启动请求失败。"
};
function message(text:string,isError=false):void{const p=el("message");p.textContent=text;p.classList.toggle("error",isError);p.hidden=!text;}
function cleanupNote(value:string):string{return value.includes("[SETTINGS_TEMP_CLEANUP_FAILED]")?"；临时文件清理失败，请勿自动删除其他文件。":"";}
function report(result:Result<unknown>):boolean{if(result.ok)return true;message((errorText[result.error.code]??"操作未完成。")+" ["+result.error.code+"]"+cleanupNote(result.error.message),true);return false;}
function active(session=lifecycle.session):boolean{return lifecycle.active&&lifecycle.ready&&lifecycle.session===session;}
function stopPolling():void{if(poll!==undefined){window.clearInterval(poll);poll=undefined;}if(queryTimer!==undefined){window.clearTimeout(queryTimer);queryTimer=undefined;}}
function startPolling():void{if(!active()||poll!==undefined)return;poll=window.setInterval(()=>tick(),400);}
function switchPage(next:"projects"|"settings"):void{
  page=next;el("projects-page").hidden=next!=="projects";el("settings-page").hidden=next!=="settings";
  for(const [id,on] of [["nav-projects",next==="projects"],["nav-settings",next==="settings"]] as const){const node=el(id);if(on)node.setAttribute("aria-current","page");else node.removeAttribute("aria-current");}
  if(next==="projects"){renderKey="";readSearch();q.focus();}
  else{settingsKey="";loadSettings(false);renderSettings(true);}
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
  return (p.status==="scanning"?"正在扫描…":p.status==="completed"?"扫描完成":p.status==="failed"?"扫描存在失败或部分结果":"等待扫描")+" · 成功 "+p.succeeded+" / 失败 "+p.failed+" / 待处理 "+p.pending+" · 安装发现 "+({complete:"完成",partial:"部分成功",failed:"失败",cancelled:"取消",pending:"等待"}[s.installationStatus])+" · 展示快照安装 "+({complete:"完成",partial:"部分成功",failed:"失败",cancelled:"取消",pending:"等待"}[s.snapshotInstallationStatus])+(s.fromDiskCache?" · 本地缓存，仅供查看":s.stale?" · 旧快照，仅供查看":"");
}
function readSearch():void{
  if(!bridge||!active())return;
  const searchAt=performance.now();
  const result=bridge.search(q.value,{hideMissing:hideMissing.checked,...(productFilter.value?{productId:productFilter.value}:{})});
  if(!result.ok){report(result);return;}
  snapshot=result.value;
  if(firstSearch){firstSearch=false;uiPerf("ui.firstSearch",searchAt,{projects:snapshot.projects.length,diskCache:snapshot.fromDiskCache===true});}
  const status=scanText(snapshot);el("scan-status").textContent=status;el("settings-progress").textContent=status;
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
  if(snapshot?.stale)return "快照已过期，请重新扫描。";
  if(p.availabilityReason==="PATH_IDENTITY_COLLISION")return "路径变体身份冲突，禁止启动："+(p.pathVariants??[]).join("；");
  if(p.availability!=="exists")return availability(p);
  if(!p.installationIds.length)return "无已确认安装，请前往设置。";
  if(p.unavailablePreferenceIds?.length)return "原安装偏好已失效，请检查选择。";
  if(!p.defaultInstallationId)return p.installationChoice==="conflict"?"来源配对冲突，请选择安装。":"请选择启动器。";
  return bridge?.info().launchEnabled?"已匹配默认安装。":"已匹配默认安装；真实启动待联合 Review。";
}
function renderProjects():void{
  if(!snapshot)return;
  const projects=snapshot.projects;
  if(!projects.some(p=>p.id===selectedId))selectedId=projects[0]?.id;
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
      const body=make("span");body.append(make("span",p.displayName,"project-title"),make("span",p.displayPath,"project-path"));
      const meta=make("span",undefined,"project-meta");meta.append(make("span",name(p.productId)),make("span",date(p.lastActivityAt)),make("span",availability(p),p.availability==="exists"?"status-ok":p.availability==="missing"?"status-error":"status-warn"));
      button.replaceChildren(body,meta);
      if(!previous){button.addEventListener("click",()=>{selectedId=p.id;renderProjects();focusSelected();});button.addEventListener("dblclick",()=>{selectedId=p.id;void openSelected();});row.append(button);}
      existing.delete(p.id);
      if(list.children[position]!==row)list.insertBefore(row,list.children[position]??null);
      position++;
    }
    for(const {row} of existing.values())row.remove();
    list.scrollTop=scroll;if(focused)focusSelected();
  }
  for(const b of Array.from(list.querySelectorAll<HTMLButtonElement>("button[data-project]"))){const on=b.dataset.project===selectedId;b.tabIndex=on?0:-1;b.setAttribute("aria-pressed",String(on));}
  renderSelection();
}
function focusSelected():void{
  const b=Array.from(list.querySelectorAll<HTMLButtonElement>("button[data-project]")).find(x=>x.dataset.project===selectedId);
  b?.focus({preventScroll:true});b?.scrollIntoView({block:"nearest"});
}
function move(delta:number):void{
  if(!snapshot?.projects.length)return;
  const i=snapshot.projects.findIndex(p=>p.id===selectedId),n=Math.max(0,Math.min(snapshot.projects.length-1,i+delta));
  selectedId=snapshot.projects[n]?.id;renderProjects();
  const b=Array.from(list.querySelectorAll<HTMLButtonElement>("button[data-project]")).find(x=>x.dataset.project===selectedId);
  b?.scrollIntoView({block:"nearest"});if(list.contains(document.activeElement))b?.focus({preventScroll:true});
}
function renderSelection():void{
  const p=selected();el("selection").hidden=!p;if(!p)return;
  el("selection-name").textContent=p.displayName;
  el("selection-reason").textContent=launchReason(p);
  const launch=el<HTMLButtonElement>("launch"),choose=el<HTMLButtonElement>("choose-launch");
  launch.disabled=busy||!active()||!!snapshot?.stale||p.availability!=="exists"||!!p.installationIds.length&&!bridge?.info().launchEnabled;
  launch.textContent=!p.installationIds.length?"配置安装":!bridge?.info().launchEnabled?"启动待审查":!p.defaultInstallationId?"选择并打开":"打开项目";
  choose.disabled=busy||!active()||!!snapshot?.stale||p.availability!=="exists"||!p.installationIds.length;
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
  if(!bridge||busy||!active()||dialog.open)return;const p=selected(),s=snapshot,session=lifecycle.session;if(!p||!s)return;
  if(s.stale||p.availability!=="exists"){message(launchReason(p),true);return;}
  if(!p.installationIds.length){switchPage("settings");message("请先确认或添加相应 IDE 安装。");return;}
  if(!bridge.info().launchEnabled&&!explicit){message("真实 IDE 启动待联合安全审查与隔离验证。");return;}
  let id:string|undefined;
  if(explicit||!p.defaultInstallationId){
    const response=bridge.listSnapshotInstallations(s.generation);if(!response.ok){report(response);return;}
    const candidates=response.value.filter(i=>p.installationIds.includes(i.id)&&i.productId===p.productId&&i.validationStatus==="verified");
    if(!candidates.length){message("安装候选已失效，请刷新。",true);return;}
    const body=make("div"),select=make("select");select.setAttribute("aria-label","选择启动器");
    for(const i of candidates)select.append(option(i.id,name(i.productId)+" "+version(i.version)+" · "+i.installRoot));
    body.append(make("p","选择用于打开 "+p.displayName+" 的安装。"),select);
    const result=await modal("选择安装",body,bridge.info().launchEnabled?"打开":"确认选择",()=>select.value);if(!result||!active(session))return;id=result;
    if(!bridge.info().launchEnabled){message("已选择候选，真实启动待联合 Review。");return;}
  }
  await task(()=>bridge.launch(s.generation,p.id,id),()=>{message("系统已接受启动请求。");});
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
function diagnosticLine(d:ScanDiagnostic):HTMLElement{return make("p",(errorText[d.code]??d.sanitizedMessage)+" ["+d.code+"]"+(d.count===undefined?"":" ×"+d.count)+cleanupNote(d.sanitizedMessage),"muted");}
function renderDiagnostics():void{
  if(page!=="settings")return;
  const box=el("diagnostics"),fragment=document.createDocumentFragment();
  for(const d of snapshot?.diagnostics??[])fragment.append(diagnosticLine(d));
  for(const i of installations.filter(i=>i.validationStatus==="invalid"))fragment.append(make("p","无效安装 · "+name(i.productId)+" · "+i.discoverySource+" · "+i.installRoot,"muted"));
  if(!fragment.childNodes.length)fragment.append(make("p","当前无全局诊断。","muted"));
  box.replaceChildren(fragment);
}
function renderSettings(force=false):void{
  if(page!=="settings"||!draft||!current)return;
  const key=JSON.stringify([current.revision,current.writable,current.resettable,draft,sources,installations,busy,snapshot?.installationStatus]);
  if(!force&&(key===settingsKey||el("settings-page").contains(document.activeElement)&&document.activeElement instanceof HTMLSelectElement))return;settingsKey=key;
  const enabled=current.writable&&!busy&&active();
  el("dirty-state").textContent=dirty?"有未保存修改":"已保存";
  el("settings-status").textContent=current.diagnostic?(errorText[current.diagnostic.code]??current.diagnostic.sanitizedMessage)+" ["+current.diagnostic.code+"]":current.writable?"设置保存在插件专属本地目录。":"设置只读。";
  const srcBox=el("sources"),srcFrag=document.createDocumentFragment();
  for(const {source,report:r} of sourceRows()){
    const row=make("article",undefined,"setting-item");
    row.append(make("strong",name(source.productId)+" · "+version(source.version)+" · "+(source.origin==="manual"?"手工":"自动")),make("p",source.xmlPath,"muted"));
    const state=r?({pending:"等待",succeeded:"成功",failed:"失败",disabled:"禁用",absent:"不存在"}[r.status]+" · "+r.records+" 条"+(r.scannedAt?" · "+date(r.scannedAt):"")):"待扫描";
    row.append(make("p",state,"muted"));for(const d of r?.diagnostics??[])row.append(diagnosticLine(d));
    const actions=make("div",undefined,"item-actions"),label=make("label",undefined,"check"),check=make("input");check.type="checkbox";check.checked=(source.origin==="auto"||source.enabled)&&!draft.disabledSourceIds.includes(source.id);check.disabled=!enabled;label.append(check,document.createTextNode("启用"));
    const pair=chooseOptions(source.productId,source.preferredInstallationId);pair.setAttribute("aria-label","来源启动器配对");pair.disabled=!enabled;
    check.addEventListener("change",()=>setSource(source,check.checked,pair.value||undefined));pair.addEventListener("change",()=>setSource(source,check.checked,pair.value||undefined));actions.append(label,pair);
    if(source.origin==="manual")actions.append(btn("移除手工来源",()=>{if(!draft)return;mark({...draft,manualSources:draft.manualSources.filter(s=>s.id!==source.id),disabledSourceIds:draft.disabledSourceIds.filter(id=>id!==source.id)});},!enabled));
    row.append(actions);srcFrag.append(row);
  }
  if(!srcFrag.childNodes.length)srcFrag.append(make("p","暂无历史来源。","muted"));srcBox.replaceChildren(srcFrag);
  const instBox=el("installations"),instFrag=document.createDocumentFragment();
  if(snapshot?.installationStatus==="pending")instFrag.append(make("p","安装发现尚未完成，可能显示旧快照候选，仅供查看。","muted"));
  const candidates=installations.filter(i=>i.validationStatus!=="invalid");
  const invalidCount=installations.length-candidates.length;
  for(const i of candidates){
    const row=make("article",undefined,"setting-item"),status=i.validationStatus==="verified"?"已确认":i.validationStatus==="needsConfirmation"?"待确认":"无效";
    row.append(make("strong",name(i.productId)+" · "+version(i.version)),make("p",status+" · "+i.discoverySource,i.validationStatus==="verified"?"status-ok":"status-warn"),make("p",i.installRoot,"muted"),make("p",i.launcherPath,"muted"));
    const actions=make("div",undefined,"item-actions");
    if(i.validationStatus==="needsConfirmation")actions.append(btn("查看并确认",()=>void previewCandidate(i.id),!enabled||dirty));
    row.append(actions);instFrag.append(row);
  }
  for(const binding of draft.manualInstallations){
    const row=make("article",undefined,"setting-item");row.append(make("strong","已保存确认 · "+name(binding.productId)),make("p",binding.installRoot,"muted"),btn("撤销确认",()=>{if(!draft)return;mark({...draft,manualInstallations:draft.manualInstallations.filter(i=>i.productId!==binding.productId||i.installRoot!==binding.installRoot)});},!enabled));instFrag.append(row);
  }
  if(!candidates.length&&!draft.manualInstallations.length)instFrag.append(make("p","暂无安装候选。","muted"));
  if(invalidCount)instFrag.append(make("p","已隐藏 "+invalidCount+" 个无效安装，详见扫描诊断。","muted"));
  instBox.replaceChildren(instFrag);
  const defaults=el("defaults"),defFrag=document.createDocumentFragment();
  for(const p of products){
    if(!candidates.some(i=>i.productId===p.id)&&!draft.preferencesByProduct[p.id])continue;
    const row=make("label",undefined,"default-row"),select=chooseOptions(p.id,draft.preferencesByProduct[p.id]);select.disabled=!enabled;
    select.addEventListener("change",()=>{if(!draft)return;const pref={...draft.preferencesByProduct};if(select.value)pref[p.id]=select.value;else delete pref[p.id];mark({...draft,preferencesByProduct:pref});});row.append(make("span",p.name),select);defFrag.append(row);
  }
  if(!defFrag.childNodes.length)defFrag.append(make("p","确认安装后可设置默认启动器。","muted"));defaults.replaceChildren(defFrag);
  const hide=el<HTMLInputElement>("default-hide-missing");hide.checked=draft.hideMissing;hide.disabled=!enabled;
  renderDiagnostics();updateButtons();
}
function updateButtons():void{
  const writable=!!current?.writable&&active()&&!busy;
  el<HTMLButtonElement>("refresh").disabled=!active()||busy||snapshot?.progress.status==="scanning";
  for(const id of ["add-source","save","discard","add-installation"])el<HTMLButtonElement>(id).disabled=id==="discard"?!dirty||busy:!writable||(id==="save"&&!dirty)||(id==="add-installation"&&dirty);
  el<HTMLButtonElement>("reset").disabled=!bridge?.info().settingsWriteEnabled||!active()||busy||!current?.resettable;
  renderSelection();
}
async function confirmPreview(preview:InstallationPreviewView,session:number):Promise<void>{
  if(!bridge||!current||!active(session))return;
  const i=preview.installation,body=make("div");
  body.append(make("p","确认后，此安装可以成为项目启动候选。仅确认你信任的 IDE 安装。"),make("strong",name(i.productId)+" "+version(i.version)),make("p",i.installRoot),make("p",i.launcherPath));
  if(await modal("确认 IDE 安装",body,"确认安装")!=="yes"||!active(session))return;
  const revision=current.revision;
  await task(()=>bridge.confirmInstallation(preview.token,true,revision),()=>{loadSettings(true);message("安装确认已保存，正在重新扫描。");startPolling();});
}
async function previewCandidate(id:string):Promise<void>{
  if(!bridge||dirty||busy)return;const session=lifecycle.session;
  let preview:InstallationPreviewView|undefined;
  await task(()=>bridge.previewCandidate(id),value=>{preview=value;});
  if(preview&&active(session))await confirmPreview(preview,session);
}
async function addInstallation():Promise<void>{
  if(!bridge||dirty||busy)return;const session=lifecycle.session,product=await chooseProduct("添加 IDE 安装");if(!product||!active(session))return;
  let preview:InstallationPreviewView|null=null;
  await task(()=>bridge.chooseInstallation(product),value=>{preview=value;});
  if(preview&&active(session))await confirmPreview(preview,session);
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
el("default-hide-missing").addEventListener("change",()=>{if(draft)mark({...draft,hideMissing:el<HTMLInputElement>("default-hide-missing").checked});});
el("discard").addEventListener("click",()=>{loadSettings(true);renderSettings(true);message("已放弃未保存修改。");});
el("save").addEventListener("click",()=>{if(!bridge||!draft||!current||!dirty)return;const payload=JSON.stringify(draft),revision=current.revision;void task(()=>bridge.updateSettings(payload,revision),()=>{loadSettings(true);message("设置已保存，旧快照已失效，正在重新扫描。");startPolling();});});
el("reset").addEventListener("click",()=>{void(async()=>{if(!bridge||!current||busy)return;const session=lifecycle.session,revision=current.revision;if(await confirm("清理设置","这会将 IDE Hub 的本地设置恢复为默认值，移除手工来源、安装确认和偏好。不会修改 IDE 历史文件。")&&active(session))await task(()=>bridge.resetSettings(true,revision),()=>{loadSettings(true);message("设置已清理。");startPolling();});})();});
document.addEventListener("keydown",event=>{
  if(dialog.open||!active()||event.isComposing)return;
  if(event.key==="Escape"){event.preventDefault();const session=lifecycle.session;void(async()=>{if(dirty&&!await confirm("离开设置","未保存修改将被丢弃，是否离开？"))return;if(bridge&&active(session))report(bridge.exit());})();return;}
  if(page!=="projects"||!(event.target===q||list.contains(event.target as Node)))return;
  if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();move(event.key==="ArrowDown"?1:-1);}
  else if(event.key==="Enter"&&!event.repeat){event.preventDefault();if(queryTimer!==undefined){window.clearTimeout(queryTimer);queryTimer=undefined;readSearch();}void openSelected();}
});
function onLifecycle(event:Lifecycle):void{
  const newEntry=event.active&&event.session!==lifecycle.session;
  if(newEntry){uiEnterAt=performance.now();firstVisible=false;firstSearch=true;uiLogCount=0;}
  if(dirty)discardedDraft=true;
  stopPolling();if(dialog.open)dialog.close();lifecycle=event;busy=false;dirty=false;current=undefined;draft=undefined;settingsKey="";renderKey="";message("");
  if(newEntry)uiPerf("ui.enter",uiEnterAt);
  const host=el("host-state");
  host.textContent=event.error?(errorText[event.error]??event.error):!event.active?"等待进入 uTools 插件…":!event.ready?"正在初始化本地设置…":"工程预览 · "+(!bridge?.info().settingsWriteEnabled?"设置只读 · ":"")+(bridge?.info().launchEnabled?"启动可用":"真实启动待联合 Review 解锁");
  if(!event.active||!event.ready){updateButtons();return;}
  uiPerf("ui.readySinceEnter",uiEnterAt);
  const settingsAt=performance.now();loadSettings(true);uiPerf("ui.settingsView",settingsAt);
  const pageAt=performance.now();switchPage(event.feature==="manageSources"?"settings":"projects");uiPerf("ui.pageSwitch",pageAt);
  const info=bridge?.info();el("runtime").textContent=info?"Node "+info.node+" · Electron "+info.electron+" · "+info.platform+"/"+info.arch:"";
  if(discardedDraft){message("上一个宿主会话结束，未保存草稿已丢弃。");discardedDraft=false;}
  startPolling();updateButtons();
}
if(bridge){bridge.subscribe(onLifecycle);}else{el("host-state").textContent="当前是普通浏览器预览，未连接 uTools 宿主。";updateButtons();}
