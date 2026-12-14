import type { IdeInstallation, ProjectItem, Result, ScanDiagnostic, SettingsV1 } from "../domain/models";
import { ProjectAccumulator, queryProjects, stableInstallationId, compareProjects } from "../domain/projects";
import type { ProjectProbe } from "../domain/projects";
import { decodeSettings, defaultSettings } from "../domain/settings";
import type { FileProbe, LaunchResult, ScanProgress, SearchSnapshot } from "./ports";
import { diagnostic, failure, mapBounded } from "./discovery-ports";
import type { AuthorizedLauncher, HubScanner, HubSettingsStore, InstallationPreview, SourceReport, ProjectCache } from "./hub-ports";
import { perf } from "./performance";
import { manualBinding } from "./hub-ports";

export interface SearchFilters { readonly hideMissing?: boolean; readonly productId?: string }
export interface HubSearch extends SearchSnapshot {
  readonly installationStatus: "complete"|"partial"|"failed"|"cancelled"|"pending";
  readonly diagnostics: readonly ScanDiagnostic[];
  readonly snapshotInstallationStatus:HubSearch["installationStatus"];
  readonly fromDiskCache?:true;
}
const ENTRY_CACHE_MS=60_000;
type Preview = { readonly token:number; readonly installation:IdeInstallation; readonly revision:number };
interface Snapshot {
  generation:number; revision:number; stale:boolean; projects:readonly ProjectItem[];
  completedAt?:number; persisted?:boolean;
  installations:readonly IdeInstallation[];
  installationStatus:HubSearch["installationStatus"];
}
interface Round {
  generation:number; revision:number; controller:AbortController; settings:SettingsV1;
  accumulator:ProjectAccumulator;
  probes:Map<string,{path:string;result:ProjectProbe}>;
  reports:Map<string,SourceReport>; diagnostics:ScanDiagnostic[];
  installations:readonly IdeInstallation[]; installationStatus:HubSearch["installationStatus"];
  healthy:boolean; progress:ScanProgress["status"]; retainSnapshot:boolean; persistedBase?:Snapshot;
}
function copy<T>(value:T):T { return JSON.parse(JSON.stringify(value)) as T; }
function sameInstall(a:IdeInstallation,b:IdeInstallation):boolean {
  return a.id===b.id&&a.productId===b.productId&&a.installRoot===b.installRoot&&a.launcherPath===b.launcherPath&&a.rootIdentity===b.rootIdentity&&a.launcherIdentity===b.launcherIdentity&&b.validationStatus==="verified";
}
export class IdeHub {
  private settings:SettingsV1=defaultSettings();
  private revision=0;
  private writable=false;
  private resettable=false;
  private recoveryRequired=false;
  private initialized=false;
  private initTask:Promise<void>|undefined;
  private settingsDiagnostic:ScanDiagnostic|undefined;
  private recoveryTask:Promise<void>|undefined;
  private generation=0;
  private snapshot:Snapshot={generation:0,revision:0,stale:true,projects:[],installations:[],installationStatus:"pending"};
  private active:Round|undefined;
  private latest:Round|undefined;
  private running:Promise<void>|undefined;
  private requested=false;
  private suspended=false;
  private sessionEpoch=0;
  private settingsSession=new AbortController();
  private previewController:AbortController|undefined;
  private saveTail:Promise<unknown>=Promise.resolve();
  private saving=0;
  private previewToken=0;
  private preview:Preview|undefined;
  private readonly launchControllers=new Set<AbortController>();
  constructor(private readonly scanner:HubScanner,private readonly probe:FileProbe,private readonly store:HubSettingsStore,private readonly launcher:AuthorizedLauncher,private readonly inspector:InstallationPreview,private readonly productNames:Readonly<Record<string,string>>,private readonly normalizePath:(value:string)=>string|null,private readonly cache?:ProjectCache){}
  initialize():Promise<void>{
    if(this.initTask)return this.initTask;
    this.initTask=(async()=>{
      const initAt=performance.now();
      const [loaded,cached]=await Promise.all([this.store.load().catch(()=>({settings:defaultSettings(),writable:false,resettable:false,diagnostic:diagnostic("SETTINGS_READ_FAILED","Settings unavailable; read-only.")})).then(value=>{perf("init.settingsRead",initAt,{writable:value.writable});return value;}),this.revision===0&&this.generation===0?this.cache?.read().catch(()=>undefined).then(value=>{perf("init.cacheRead",initAt,{hit:!!value,projects:value?.projects.length??0});return value;}):undefined]);
      this.settings=copy(loaded.settings);this.writable=loaded.writable;this.resettable=loaded.resettable;
      const permanent=["SETTINGS_VERSION_UNSUPPORTED","SETTINGS_SCHEMA_UNDETERMINED","SETTINGS_CORRUPT","SETTINGS_ENCODING_INVALID","SETTINGS_TOO_LARGE","SETTINGS_ROOT_CHANGED","SETTINGS_ROOT_INVALID"];
      this.recoveryRequired=!loaded.writable&&!permanent.includes(loaded.diagnostic?.code??"");this.settingsDiagnostic=loaded.diagnostic;this.initialized=true;
      if(cached&&this.cache&&loaded.writable&&this.revision===0&&this.generation===0&&cached.settingsKey===this.cache.settingsKey(this.settings)){
        // Cache cannot contain an authorized installation or project identity.
        this.snapshot={generation:0,revision:0,stale:true,persisted:true,projects:cached.projects.filter(p=>Object.hasOwn(this.productNames,p.productId)),installations:[],installationStatus:"pending"};
      }
      perf("init.complete",initAt,{cacheAccepted:this.snapshot.persisted===true,projects:this.snapshot.projects.length});
    })();return this.initTask;
  }
  /** Re-enter after conflict only; SettingsFile refuses while an uncertain writer still holds a physical slot. */
  recoverSettings():Promise<void>{
    if(this.recoveryTask)return this.recoveryTask;
    this.recoveryTask=(async()=>{await this.saveTail;if(!this.recoveryRequired)return;this.invalidate();this.initialized=false;this.initTask=undefined;await this.initialize();})().finally(()=>{this.recoveryTask=undefined;});
    return this.recoveryTask;
  }
  getSettings():{settings:SettingsV1;writable:boolean;resettable:boolean;diagnostic?:ScanDiagnostic}{
    return copy({settings:this.settings,writable:this.initialized&&this.writable,resettable:this.initialized&&this.resettable,...(this.settingsDiagnostic?{diagnostic:this.settingsDiagnostic}:{})});
  }
  private current(round:Round):boolean{
    return this.active===round&&round.revision===this.revision&&!round.controller.signal.aborted;
  }
  private publish(round:Round):void{
    if(!this.current(round)||!round.healthy)return;
    if(round.retainSnapshot&&round.progress!=="completed"){
      // Only cold disk restoration has an incremental display overlay. It never authorizes.
      if(round.persistedBase&&round.progress==="scanning"){
        const base=round.persistedBase;
        const key=(p:ProjectItem)=>JSON.stringify([p.productId,p.canonicalPath.replaceAll("/","\\").toLowerCase()]);
        const rows=new Map(base.projects.map(p=>[key(p),p]));
        for(const p of round.accumulator.items(round.installations,round.settings,round.probes)){
          const k=key(p),old=rows.get(k);
          if(!old&&rows.size>=10_000)continue;
          rows.set(k,{id:old?.id??"cache:fresh:"+p.id,productId:p.productId,canonicalPath:p.canonicalPath,displayPath:p.displayPath,displayName:p.displayName,lastActivityAt:p.lastActivityAt,sourceIds:[],installationIds:[],availability:p.availability,availabilityReason:"CACHED_DISPLAY_ONLY"});
        }
        this.snapshot={...base,projects:[...rows.values()].sort(compareProjects)};
      }
      return;
    }
    this.snapshot={generation:round.generation,revision:round.revision,stale:!this.writable||round.progress==="failed",projects:round.accumulator.items(round.installations,round.settings,round.probes),installations:round.installations,installationStatus:round.installationStatus,...(round.progress==="completed"?{completedAt:performance.now()}:{})};
  }
  private restorePersisted(round:Round):void{if(round.persistedBase&&round.revision===this.revision)this.snapshot=round.persistedBase;}
  private stale():void{this.snapshot={...this.snapshot,stale:true};}
  private invalidate():void{
    this.revision++;this.stale();this.active?.controller.abort();this.preview=undefined;this.previewController?.abort();
    for(const controller of this.launchControllers)controller.abort();
  }
  /** Reuse only a complete scan in this settings revision and live hub instance. */
  refreshOnEnter():Promise<void>{
    const completed=this.snapshot.completedAt;
    if(!this.suspended&&!this.running&&!this.requested&&this.latest?.progress==="completed"&&!this.snapshot.stale&&this.snapshot.revision===this.revision&&completed!==undefined&&performance.now()-completed<ENTRY_CACHE_MS){perf("entry.memoryHit",performance.now(),{projects:this.snapshot.projects.length,generation:this.snapshot.generation});return Promise.resolve();}
    perf("entry.refresh",performance.now(),{diskCache:this.snapshot.persisted===true,projects:this.snapshot.projects.length});
    return this.refresh();
  }
  /** Coalesced single flight: an aborted round retains its physical slots until it settles. */
  refresh():Promise<void>{
    if(this.suspended)return Promise.resolve();
    this.requested=true;
    // A retained complete snapshot is useful for search, but not launch during refresh.
    if(this.snapshot.completedAt!==undefined)this.stale();
    if(!this.running){
      this.running=(async()=>{
        await this.initialize();
        while(this.requested&&!this.suspended){
          this.requested=false;
          // A queued second refresh must also invalidate a just-completed snapshot.
          if(this.snapshot.completedAt!==undefined)this.stale();
          const round:Round={generation:++this.generation,revision:this.revision,controller:new AbortController(),settings:copy(this.settings),accumulator:new ProjectAccumulator(),probes:new Map(),reports:new Map(),diagnostics:[],installations:[],installationStatus:"pending",healthy:false,progress:"scanning",retainSnapshot:(this.snapshot.completedAt!==undefined||this.snapshot.persisted===true)&&this.snapshot.revision===this.revision,...(this.snapshot.persisted&&this.snapshot.revision===this.revision?{persistedBase:this.snapshot}:{})};
          this.active=this.latest=round;
          const roundAt=performance.now();
          try{await this.run(round);}catch{
            if(this.current(round)){round.progress="failed";round.diagnostics.push(diagnostic("REFRESH_FAILED","Refresh failed."));this.restorePersisted(round);this.stale();}
          }finally{perf("scan.total",roundAt,{generation:round.generation,completed:round.progress==="completed",cancelled:round.controller.signal.aborted,projects:this.snapshot.projects.length});if(this.active===round)this.active=undefined;}
        }
      })().finally(()=>{this.running=undefined;if(this.requested)void this.refresh();});
    }
    return this.running;
  }
  resume():void{if(this.settingsSession.signal.aborted)this.settingsSession=new AbortController();this.suspended=false;}
  suspend():void{this.sessionEpoch++;this.suspended=true;this.settingsSession.abort();this.cancelRefresh();this.previewToken++;this.preview=undefined;this.previewController?.abort();for(const c of this.launchControllers)c.abort();}
  cancelRefresh():void{this.requested=false;if(this.active&&this.active.progress!=="completed")this.restorePersisted(this.active);if(this.active&&this.active.progress!=="completed"&&this.snapshot.generation===this.active.generation)this.stale();this.active?.controller.abort();if(this.latest?.progress==='scanning')this.latest.progress='idle';}
  private async run(round:Round):Promise<void>{
    const signal=round.controller.signal,scanAt=performance.now();
    let firstSource=true;
    const result=await this.scanner.scan(round.settings,signal,{
      enumerated:result=>{
        if(!this.current(round))return;
        perf("scan.sourcesDiscovered",scanAt,{generation:round.generation,sources:result.sources.length});
        for(const source of result.sources)round.reports.set(source.id,{source,status:source.enabled?"pending":"disabled",records:0,diagnostics:[]});
      },
      source:(source,read)=>{
        if(!this.current(round)||!source.enabled)return;
        if(!read.ok&&source.origin==="auto"&&read.error.code==="PATH_MISSING"){
          round.reports.delete(source.id);return;
        }
        round.reports.set(source.id,{source,status:read.ok?"succeeded":"failed",records:read.ok?read.value.projects.length:0,diagnostics:read.ok?read.value.diagnostics:[diagnostic(read.error.code,"History source unavailable.")],scannedAt:Date.now()});
        if(read.ok){round.accumulator.add(source,read.value.projects);round.healthy=true;this.publish(round);if(firstSource){firstSource=false;perf("scan.firstSourcePublished",scanAt,{generation:round.generation,records:read.value.projects.length,projects:this.snapshot.projects.length});}}
      },
      installations:result=>{
        if(!this.current(round))return;
        round.installationStatus=result.ok?result.value.status:"failed";
        round.installations=result.ok&&result.value.status!=="failed"&&result.value.status!=="cancelled"?result.value.installations.map(i=>({...i,id:stableInstallationId(i)})):[];
        round.diagnostics.push(...(result.ok?result.value.diagnostics:[diagnostic(result.error.code,"Installation discovery failed.")]));
        this.publish(round);
        perf("scan.installationsDiscovered",scanAt,{generation:round.generation,installations:round.installations.length,complete:round.installationStatus==="complete"});
      }
    });
    perf("scan.discoveryComplete",scanAt,{generation:round.generation,cancelled:result.cancelled});
    if(!this.current(round))return;
    if(result.cancelled){round.progress="failed";this.restorePersisted(round);this.stale();return;}
    round.diagnostics.push(...result.sources.diagnostics);
    if(!round.healthy){
      if(result.sources.status==="complete"){round.healthy=true;this.publish(round);}
      else{round.progress="failed";this.restorePersisted(round);this.stale();return;}
    }
    // Publish successful sources before any project probe. Pending paths remain unknown.
    // Project attribute checks are bounded and never read project files.
    let probed=0;const probeAt=performance.now();
    await mapBounded(round.accumulator.paths(),signal,async item=>{
      const state=await this.probe.probeLocal(item.path,signal).catch(()=>({availability:"unknown" as const,reason:"PROJECT_PROBE_FAILED"}));
      if(this.current(round))round.probes.set(item.id,{path:item.path,result:state});
      return item.id;
    },()=>{if(++probed===1||probed%32===0)this.publish(round);});
    perf("scan.projectProbes",probeAt,{generation:round.generation,probed});
    if(!this.current(round))return;
    round.progress=result.sources.status==="complete"&&round.installationStatus==="complete"?"completed":"failed";
    if(round.progress==="failed"){this.restorePersisted(round);this.stale();}
    this.publish(round);
    perf("scan.snapshotPublished",scanAt,{generation:round.generation,projects:this.snapshot.projects.length,complete:round.progress==="completed"});
    if(round.progress==="completed"&&this.current(round)&&this.writable&&this.snapshot.generation===round.generation&&this.cache){
      // Best effort, independent of settings; failed cache IO cannot fail the scan.
      const cacheAt=performance.now();await this.cache.write(round.settings,this.snapshot.projects,signal).catch(()=>undefined);
      perf("scan.cacheWrite",cacheAt,{generation:round.generation,cancelled:signal.aborted});
    }
  }
  search(query:string,filters:SearchFilters={}):HubSearch{
    if(typeof query!=="string"||query.length>2048)query="";
    const round=this.latest;
    const reports=[...(round?.reports.values()??[])];
    const progress:ScanProgress={status:!this.suspended&&(this.running||this.requested)?"scanning":round?.progress??"idle",succeeded:reports.filter(r=>r.status==="succeeded").length,failed:reports.filter(r=>r.status==="failed").length,pending:reports.filter(r=>r.status==="pending").length};
    const diagnostics=[...(this.settingsDiagnostic?[this.settingsDiagnostic]:[]),...(round?.diagnostics??[])];
    return copy({generation:this.snapshot.generation,stale:this.snapshot.stale,projects:queryProjects(this.snapshot.projects,query,filters.hideMissing??this.settings.hideMissing,this.productNames,filters.productId),progress,installationStatus:round?.installationStatus??this.snapshot.installationStatus,snapshotInstallationStatus:this.snapshot.installationStatus,...(this.snapshot.persisted?{fromDiskCache:true as const}:{}),diagnostics});
  }
  listSources():readonly SourceReport[]{return copy([...(this.latest?.reports.values()??[])].sort((a,b)=>a.source.id<b.source.id?-1:a.source.id>b.source.id?1:0));}
  listSnapshotInstallations(generation:number):readonly IdeInstallation[]{return generation===this.snapshot.generation?copy(this.snapshot.installations):[];}
  listInstallations():readonly IdeInstallation[]{return copy(this.latest?.installationStatus==='pending'?this.snapshot.installations:this.latest?.installations??this.snapshot.installations);}
  private serializeSave<T>(fn:()=>Promise<T>):Promise<T>{
    this.saving++;
    for(const controller of this.launchControllers)controller.abort();
    const task=this.saveTail.then(fn,fn).finally(()=>{this.saving--;});this.saveTail=task.catch(()=>undefined);return task;
  }
  private async apply(next:SettingsV1,signal:AbortSignal):Promise<Result<true>>{
    const saved=await this.store.save(next,signal).catch(()=>failure("SETTINGS_SAVE_UNCERTAIN","Settings commit status unknown."));
    if(saved.ok){this.settings=copy(next);this.writable=true;this.resettable=true;this.recoveryRequired=false;this.settingsDiagnostic=undefined;this.invalidate();void this.refresh();}
    else if(saved.error.code==="SETTINGS_CONFLICT"||saved.error.code==="SETTINGS_SAVE_UNCERTAIN"){this.writable=false;this.resettable=false;this.recoveryRequired=true;this.settingsDiagnostic=diagnostic(saved.error.code,saved.error.message);this.invalidate();}
    return saved;
  }
  /** Untrusted bridge input may change preferences and remove confirmations, never create one. */
  updateSettings(input:unknown):Promise<Result<true>>{const epoch=this.sessionEpoch,signal=this.settingsSession.signal;return this.serializeSave(async()=>{
    await this.initialize();
    if(this.suspended||epoch!==this.sessionEpoch||signal.aborted)return failure("STALE_SELECTION","Plugin session ended.");
    const next=decodeSettings(input);if(!next.ok)return next;
    if(!this.writable)return failure("SETTINGS_READ_ONLY","Settings are read-only.");
    const allowed=new Set(this.settings.manualInstallations.map(i=>JSON.stringify(i)));
    if(next.value.manualInstallations.some(i=>!allowed.has(JSON.stringify(i))))return failure("CONFIRMATION_REQUIRED","New or changed installation must be confirmed from a trusted preview.");
    const normalizedSources:SettingsV1["manualSources"][number][]=[];
    const canonicalIds=new Set<string>(),disabled=new Set(next.value.disabledSourceIds);
    for(const source of next.value.manualSources){
      const path=this.normalizePath(source.xmlPath);
      if(!path||!path.toLowerCase().endsWith("\\recentprojects.xml")||!Object.hasOwn(this.productNames,source.productId))return failure("SOURCE_INVALID","Unsupported history source or product.");
      const id=source.productId+":"+path.toLowerCase();
      if(canonicalIds.has(id))return failure("SOURCE_DUPLICATE","Duplicate history source.");
      canonicalIds.add(id);if(disabled.has(source.id))disabled.add(id);
      normalizedSources.push({...source,id,xmlPath:path});
    }
    return this.apply({...next.value,manualSources:normalizedSources,disabledSourceIds:[...disabled]},signal);
  });}
  cancelInstallationPreview():void{this.previewToken++;this.preview=undefined;this.previewController?.abort();}
  async previewInstallation(productId:string,root:string):Promise<Result<{token:number;installation:IdeInstallation}>>{
    await this.initialize();
    const revision=this.revision,token=++this.previewToken;
    this.preview=undefined;
    this.previewController?.abort();const controller=new AbortController();this.previewController=controller;
    if(this.suspended)return failure("STALE_SELECTION","Plugin session ended.");
    const result=await this.inspector.inspect(productId,root,controller.signal).catch(()=>failure("INSTALL_PREVIEW_FAILED","Installation preview failed."));
    if(this.suspended||controller.signal.aborted||token!==this.previewToken||revision!==this.revision)return failure("STALE_SELECTION","Installation preview expired.");
    if(!result.ok)return result;
    const installation={...result.value,id:stableInstallationId(result.value)};
    if(!manualBinding(installation))return failure("INSTALL_INVALID","Installation cannot be confirmed.");
    this.preview={token,installation,revision};return {ok:true,value:copy({token,installation})};
  }
  confirmInstallation(token:number,confirmed:boolean):Promise<Result<true>>{const epoch=this.sessionEpoch,signal=this.settingsSession.signal;return this.serializeSave(async()=>{
    await this.initialize();
    if(this.suspended||epoch!==this.sessionEpoch||signal.aborted)return failure("STALE_SELECTION","Plugin session ended.");
    if(confirmed!==true)return failure("CONFIRMATION_REQUIRED","Confirm the displayed installation.");
    const preview=this.preview;this.preview=undefined;
    if(!this.writable||!preview||preview.token!==token||preview.revision!==this.revision)return failure("STALE_SELECTION","Installation preview expired.");
    // Fresh preview from the trusted provider; UI never supplies object IDs.
    const controller=new AbortController();this.previewController=controller;
    const fresh=await this.inspector.inspect(preview.installation.productId,preview.installation.installRoot,controller.signal).catch(()=>failure("INSTALL_PREVIEW_FAILED","Installation preview failed."));
    if(this.suspended||epoch!==this.sessionEpoch||signal.aborted||controller.signal.aborted||preview.revision!==this.revision||preview.token!==this.previewToken)return failure("STALE_SELECTION","Plugin session ended.");
    if(!fresh.ok)return fresh;
    const binding=manualBinding(fresh.value),previous=manualBinding(preview.installation);
    if(!binding||JSON.stringify(binding)!==JSON.stringify(previous))return failure("INSTALL_RECONFIRM_REQUIRED","Installation identity changed; preview again.");
    const next={...this.settings,manualInstallations:[...this.settings.manualInstallations.filter(i=>i.productId!==binding.productId||i.installRoot!==binding.installRoot),binding]};
    const checked=decodeSettings(next);return checked.ok?this.apply(checked.value,signal):checked;
  });}
  resetSettings(confirmed:boolean):Promise<Result<true>>{const epoch=this.sessionEpoch,signal=this.settingsSession.signal;return this.serializeSave(async()=>{
    await this.initialize();
    if(this.suspended||epoch!==this.sessionEpoch||signal.aborted)return failure("STALE_SELECTION","Plugin session ended.");
    const saved=await this.store.reset(confirmed,signal).catch(()=>failure("SETTINGS_SAVE_UNCERTAIN","Settings commit status unknown."));
    if(saved.ok){this.settings=defaultSettings();this.writable=true;this.resettable=true;this.recoveryRequired=false;this.settingsDiagnostic=undefined;this.invalidate();void this.refresh();}
    else if(saved.error.code==="SETTINGS_CONFLICT"||saved.error.code==="SETTINGS_SAVE_UNCERTAIN"){this.writable=false;this.resettable=false;this.recoveryRequired=true;this.settingsDiagnostic=diagnostic(saved.error.code,saved.error.message);this.invalidate();}
    return saved;
  });}
  async launch(generation:number,projectId:string,installationId?:string):Promise<LaunchResult>{
    const snap=this.snapshot;
    if(this.suspended||!this.initialized||!this.writable||this.saving||snap.stale||snap.generation!==generation||snap.revision!==this.revision)return failure("STALE_SELECTION","Refresh before launching.");
    if(this.launchControllers.size)return failure("BUSY","Another launch request is in progress.");
    const project=snap.projects.find(p=>p.id===projectId);
    if(!project||project.availability!=="exists"||!project.projectIdentity)return failure("PROJECT_UNAVAILABLE","Project is not an available local directory.");
    const selectedId=installationId??project.defaultInstallationId;
    if(!selectedId)return failure(project.installationIds.length?"INSTALLATION_CHOICE_REQUIRED":"INSTALLATION_UNAVAILABLE","Choose or confirm an installation.");
    const installation=snap.installations.find(i=>i.id===selectedId);
    if(!installation||!project.installationIds.includes(selectedId)||installation.productId!==project.productId||installation.validationStatus!=="verified")return failure("INSTALLATION_UNAVAILABLE","Selected installation is not authorized.");
    const revision=this.revision,controller=new AbortController();
    this.launchControllers.add(controller);
    const stillCurrent=():boolean=>{
      const now=this.snapshot,p=now.projects.find(p=>p.id===projectId),i=now.installations.find(i=>i.id===selectedId);
      return !this.suspended&&!controller.signal.aborted&&!this.saving&&this.writable&&!now.stale&&now.generation===generation&&now.revision===revision&&revision===this.revision&&!!p&&p.availability==="exists"&&p.canonicalPath===project.canonicalPath&&p.projectIdentity===project.projectIdentity&&p.productId===project.productId&&p.installationIds.includes(selectedId)&&!!i&&sameInstall(installation,i)&& (installationId!==undefined||p.defaultInstallationId===selectedId);
    };
    try{return await this.launcher.launch({installation:copy(installation),project:copy(project),settings:copy(this.settings),signal:controller.signal,stillCurrent});}
    catch{return failure("LAUNCH_FAILED","IDE launch failed.");}
    finally{this.launchControllers.delete(controller);}
  }
}
