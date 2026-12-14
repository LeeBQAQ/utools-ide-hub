import type { HubBridge, Lifecycle, InstallationPreviewView } from "./contracts";
import type { Result, HistorySource } from "../../domain/models";
import { decodeSettingsText, SETTINGS_MAX_BYTES } from "../../domain/settings";
import { failure } from "../../application/discovery-ports";
import { PRODUCTS, productById } from "../../providers/jetbrains/products";
import { normalizeWindowsPath } from "../../platform/windows/local-access";
import { createIdeHub, requestNativeConsent } from "./application";
import { enablePerformanceDiagnostics, perf } from "../../application/performance";
import type { IdeHub } from "../../application/ide-hub";

// Engineering build: activate real IDE execution only after combined review and
// explicit isolation/host validation approval. No renderer-controlled override.
const LAUNCH_ENABLED:boolean=false;
const SETTINGS_WRITE_ENABLED:boolean=false; // read-only engineering preview until authorized verification
const SCAN_BUDGET=Object.freeze({maxReadBytes:64*1024*1024,maxRecords:10_000});
enablePerformanceDiagnostics();
const bootAt=performance.now();
const host=window.utools;
let hub:IdeHub|undefined;
let lifecycle:Lifecycle={active:false,feature:"openProjects",session:0,ready:false};
let subscriber:((event:Lifecycle)=>void)|undefined;
let revision=0,busy=false;
let previewSession=-1,previewToken=-1;
let trustedPreview:InstallationPreviewView|undefined;
let sessionController=new AbortController();
const chosenSources=new Set<string>();
const validId=(v:unknown):v is string=>typeof v==="string"&&v.length>0&&v.length<=65536&&!/[\x00-\x1f]/.test(v);
const validNumber=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
const success=<T>(value:T):Result<T>=>({ok:true,value});
const invalid=()=>failure("INVALID_ARGUMENT","Invalid request.");
const unavailable=()=>failure("HOST_UNAVAILABLE","Plugin is not active or initialized.");
const sourceKey=(productId:string,path:string)=>productId+":"+path.toLowerCase();
const exactSourceKey=(productId:string,path:string)=>JSON.stringify([productId,path]);
function notify():void{try{subscriber?.({...lifecycle});}catch{/* isolate view callback */}}
function readyHub():IdeHub|undefined{return lifecycle.active&&lifecycle.ready?hub:undefined;}
function safe<T>(fn:(h:IdeHub)=>Result<T>):Result<T>{
  const h=readyHub();if(!h)return unavailable();
  try{return fn(h);}catch{return failure("HOST_OPERATION_FAILED","Plugin operation failed.");}
}
async function action<T>(fn:(h:IdeHub,session:number)=>Promise<Result<T>>,expectedRevision?:number,mutates=false):Promise<Result<T>>{
  const h=readyHub();if(!h)return unavailable();
  if(busy)return failure("BUSY","Another operation is in progress.");
  if(mutates&&!SETTINGS_WRITE_ENABLED)return failure("SETTINGS_REVIEW_REQUIRED","Settings writes are disabled pending review.");
  if(mutates&&!validNumber(expectedRevision))return invalid();
  if(expectedRevision!==undefined&&expectedRevision!==revision)return failure("STALE_SETTINGS","Settings changed. Reload first.");
  const session=lifecycle.session;busy=true;
  try{
    const result=await fn(h,session);
    if(mutates&&(result.ok||!result.ok&&(result.error.code==="SETTINGS_CONFLICT"||result.error.code==="SETTINGS_SAVE_UNCERTAIN"))){revision++;chosenSources.clear();previewSession=-1;previewToken=-1;}
    if(!lifecycle.active||lifecycle.session!==session)return failure("STALE_SELECTION","Plugin session ended.");
    return result;
  }catch{return failure("HOST_OPERATION_FAILED","Plugin operation failed.");}
  finally{busy=false;}
}
function pick(kind:"history"|"installation"):Result<string|null>{
  if(!host||!readyHub())return unavailable();
  try{
    const paths=host.showOpenDialog(kind==="history"?{title:"选择 recentProjects.xml",properties:["openFile"],filters:[{name:"XML",extensions:["xml"]}]}:{title:"选择 IDE 安装根目录",properties:["openDirectory"]});
    if(paths===undefined||paths.length===0)return success(null);
    if(!Array.isArray(paths)||paths.length!==1||typeof paths[0]!=="string")return invalid();
    const path=normalizeWindowsPath(paths[0]);
    if(!path||kind==="history"&&!path.toLowerCase().endsWith("\\recentprojects.xml"))return failure("UNSUPPORTED_PATH","Select a supported local path.");
    return success(path);
  }catch{return failure("DIALOG_FAILED","File selection failed.");}
}
async function preview(h:IdeHub,session:number,productId:string,root:string):Promise<Result<InstallationPreviewView>>{
  previewSession=-1;previewToken=-1;
  const result=await h.previewInstallation(productId,root);
  if(result.ok&&lifecycle.active&&session===lifecycle.session){previewSession=session;previewToken=result.value.token;trustedPreview=JSON.parse(JSON.stringify(result.value)) as InstallationPreviewView;}
  return result;
}
const bridge:HubBridge={
  info:()=>({marker:"CH04",node:process.versions.node,electron:process.versions.electron??"unknown",platform:process.platform,arch:process.arch,launchEnabled:LAUNCH_ENABLED,settingsWriteEnabled:SETTINGS_WRITE_ENABLED}),
  lifecycle:()=>({...lifecycle}),
  subscribe:listener=>{if(typeof listener==="function"){subscriber=listener;notify();}},
  products:()=>PRODUCTS.map(p=>({id:p.id,name:p.displayName})),
  search:(query,filters)=>safe(h=>{
    if(typeof query!=="string"||query.length>2048||!filters||typeof filters!=="object"||Array.isArray(filters)||Object.keys(filters).some(k=>k!=="hideMissing"&&k!=="productId")||filters.hideMissing!==undefined&&typeof filters.hideMissing!=="boolean"||filters.productId!==undefined&&(typeof filters.productId!=="string"||!productById(filters.productId)))return invalid();
    return success(h.search(query,{...(filters.hideMissing===undefined?{}:{hideMissing:filters.hideMissing}),...(filters.productId===undefined?{}:{productId:filters.productId})}));
  }),
  listSources:()=>safe(h=>success(h.listSources())),
  listInstallations:()=>safe(h=>success(h.listInstallations())),
  listSnapshotInstallations:generation=>safe(h=>validNumber(generation)?success(h.listSnapshotInstallations(generation)):invalid()),
  getSettings:()=>safe(h=>{const settings=h.getSettings();return success({...settings,writable:SETTINGS_WRITE_ENABLED&&settings.writable,resettable:SETTINGS_WRITE_ENABLED&&settings.resettable,revision});}),
  refresh:async()=>{const h=readyHub();if(!h)return unavailable();if(busy)return failure("BUSY","Another operation is in progress.");try{await h.refresh();return success(true as const);}catch{return failure("REFRESH_FAILED","Refresh failed.");}},
  chooseHistory:productId=>safe(()=>{
    if(busy||typeof productId!=="string"||!productById(productId))return invalid();
    const session=lifecycle.session,selected=pick("history");
    if(!selected.ok||selected.value===null)return selected.ok?success(null):selected;
    if(!lifecycle.active||session!==lifecycle.session)return failure("STALE_SELECTION","Plugin session ended.");
    const id=sourceKey(productId,selected.value);
    const selectedKey=exactSourceKey(productId,selected.value);
    if(chosenSources.size>=200&&!chosenSources.has(selectedKey))return failure("SOURCE_LIMIT","Too many pending selections.");
    chosenSources.add(selectedKey);
    const source:HistorySource={id,productId,xmlPath:selected.value,version:"unknown",origin:"manual",enabled:true};
    return success(source);
  }),
  chooseInstallation:productId=>action(async(h,session)=>{
    if(typeof productId!=="string"||!productById(productId))return invalid();
    const selected=pick("installation");
    if(!selected.ok||selected.value===null)return selected.ok?success(null):selected;
    if(!lifecycle.active||lifecycle.session!==session)return failure("STALE_SELECTION","Plugin session ended.");
    return preview(h,session,productId,selected.value);
  }),
  previewCandidate:id=>action(async(h,session)=>{
    if(!validId(id))return invalid();
    const i=h.listInstallations().find(item=>item.id===id&&item.validationStatus!=="invalid");
    if(!i)return failure("INSTALLATION_UNAVAILABLE","Installation not found.");
    return preview(h,session,i.productId,i.installRoot);
  }),
  confirmInstallation:(token,confirmed,base)=>action(async(h,session)=>{
    if(!validNumber(token)||confirmed!==true||!validNumber(base)||previewSession!==session||previewToken!==token)return invalid();
    const selected=trustedPreview;trustedPreview=undefined;previewSession=-1;previewToken=-1;
    if(!selected||selected.token!==token)return invalid();
    const signal=sessionController.signal;
    const answer=await requestNativeConsent({kind:"installation",product:selected.installation.productId,root:selected.installation.installRoot,launcher:selected.installation.launcherPath},signal);
    if(!answer.ok){h.cancelInstallationPreview();return answer;}
    if(signal.aborted||!lifecycle.active||session!==lifecycle.session||revision!==base){h.cancelInstallationPreview();return failure("STALE_SELECTION","Confirmation expired.");}
    return h.confirmInstallation(token,true);
  },base,true),
  updateSettings:(payload,base)=>action(async h=>{
    if(typeof payload!=="string"||payload.length>SETTINGS_MAX_BYTES||!validNumber(base))return invalid();
    const decoded=decodeSettingsText(payload);if(!decoded.ok)return decoded;
    const known=new Set([...h.getSettings().settings.manualSources,...h.listSources().map(x=>x.source)].map(s=>exactSourceKey(s.productId,s.xmlPath)));
    for(const source of decoded.value.manualSources){
      const path=normalizeWindowsPath(source.xmlPath);
      if(!path||!productById(source.productId)||!path.toLowerCase().endsWith("\\recentprojects.xml"))return invalid();
      const id=exactSourceKey(source.productId,path);
      if(!known.has(id)&&!chosenSources.has(id))return failure("SOURCE_SELECTION_REQUIRED","Choose the history file using the dialog.");
    }
    return h.updateSettings(decoded.value);
  },base,true),
  resetSettings:(confirmed,base)=>action(async(h,session)=>{
    if(confirmed!==true||!validNumber(base))return invalid();
    const signal=sessionController.signal,answer=await requestNativeConsent({kind:"reset"},signal);
    if(!answer.ok)return answer;
    if(signal.aborted||!lifecycle.active||session!==lifecycle.session||revision!==base)return failure("STALE_SELECTION","Confirmation expired.");
    return h.resetSettings(true);
  },base,true),
  launch:(generation,projectId,installationId)=>action(async h=>{
    if(!validNumber(generation)||!validId(projectId)||installationId!==undefined&&!validId(installationId))return invalid();
    if(!LAUNCH_ENABLED)return failure("LAUNCH_REVIEW_REQUIRED","Real IDE launch is disabled in this engineering build pending review.");
    return h.launch(generation,projectId,installationId);
  }),
  exit:()=>safe(()=>{if(!host)return unavailable();host.outPlugin(false);return success(true);})
};
Object.defineProperty(window,"ideHub",{value:Object.freeze(bridge),writable:false,configurable:false});
async function enter(code:unknown):Promise<void>{
  if(code!=="openProjects"&&code!=="manageSources")return;
  const enteredAt=performance.now();
  const session=lifecycle.session+1;
  perf("host.enter",enteredAt,{session,pid:process.pid,reusedHub:hub!==undefined});
  sessionController.abort();sessionController=new AbortController();trustedPreview=undefined;
  hub?.suspend();
  lifecycle={active:true,feature:code,session,ready:false};
  previewSession=-1;previewToken=-1;chosenSources.clear();notify();
  try{
    if(!host)throw Error();
    const compositionAt=performance.now();
    hub??=createIdeHub(host.getPluginLocalDataPath(),SCAN_BUDGET,LAUNCH_ENABLED,true);
    perf("host.composition",compositionAt,{session});
    const h=hub;
    const initAt=performance.now();await h.initialize();perf("host.initialize",initAt,{session});
    const recoveryAt=performance.now();await h.recoverSettings();perf("host.recoverSettings",recoveryAt,{session});
    if(!lifecycle.active||lifecycle.session!==session)return;
    h.resume();
    lifecycle={...lifecycle,ready:true};
    const refresh=h.refreshOnEnter();perf("host.ready",enteredAt,{session});
    const notifyAt=performance.now();notify();perf("host.notify",notifyAt,{session});
    void refresh.catch(()=>{if(lifecycle.session===session&&lifecycle.active){lifecycle={...lifecycle,error:"REFRESH_FAILED"};notify();}});
  }catch{if(lifecycle.session===session){lifecycle={...lifecycle,ready:false,error:"HOST_INITIALIZATION_FAILED"};notify();}}
}
try{
  if(!host)throw Error();
  host.onPluginEnter(event=>{void enter(event?.code);});
  perf("host.preloadReady",bootAt,{pid:process.pid});
  host.onPluginOut(()=>{
    perf("host.out",performance.now(),{session:lifecycle.session,pid:process.pid});
    sessionController.abort();trustedPreview=undefined;
    lifecycle={...lifecycle,active:false,ready:false,session:lifecycle.session+1};
    previewSession=-1;previewToken=-1;chosenSources.clear();hub?.suspend();notify();
  });
}catch{lifecycle={...lifecycle,error:"HOST_UNAVAILABLE"};notify();}
