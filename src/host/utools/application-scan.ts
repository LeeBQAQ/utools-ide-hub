import { perf } from "../../application/performance";
import type { SettingsV1,ProjectItem,IdeInstallation,Result } from "../../domain/models";
import type { HubScanner, ScanObserver, HubScanResult, ScanBudget, LaunchProjectEvidence } from "../../application/hub-ports";
import type { SourceDiscoveryResult } from "../../application/discovery-ports";
import { DISCOVERY_LIMITS, diagnostic, failure, mapBounded } from "../../application/discovery-ports";
import { JetBrainsDiscovery } from "../../providers/jetbrains/discovery";
import { JetBrainsHistoryReader } from "../../providers/jetbrains/history";
import type { WindowsDiscoveryIO } from "../../platform/windows/local-access";
import { ProjectAccumulator,stableInstallationId } from "../../domain/projects";
import type { ProjectProbe } from "../../domain/projects";
import { productById } from "../../providers/jetbrains/products";
import { win32 } from "node:path";

/** Production scan consumes each read synchronously and retains only lightweight
 * source summaries here, rather than CH02's isolated array of all RawProject data. */
export class JetBrainsApplicationScanner implements HubScanner {
  constructor(private readonly io:WindowsDiscoveryIO,private readonly budget:ScanBudget){
    if(!Number.isSafeInteger(budget.maxReadBytes)||budget.maxReadBytes<1||budget.maxReadBytes>DISCOVERY_LIMITS.candidates*DISCOVERY_LIMITS.xmlBytes||!Number.isSafeInteger(budget.maxRecords)||budget.maxRecords<1||budget.maxRecords>DISCOVERY_LIMITS.candidates*DISCOVERY_LIMITS.entries)throw new Error('Invalid scan budget');
  }
  /** Foreground request independent of the background scan generation. Cached rows
   * supply selection coordinates only; current enabled history must prove membership. */
  resolveLaunch(settings:SettingsV1,selection:ProjectItem,signal:AbortSignal,allCandidates=false):Promise<Result<LaunchProjectEvidence>>{
    return this.io.foreground(signal,async()=>{
      const start=performance.now(),product=productById(selection.productId),path=this.io.normalizeLocalPath(selection.canonicalPath);
      if(!product||!path||path!==selection.canonicalPath)return failure("UNSUPPORTED_PATH","Unsupported project path.");
      const roots=await this.io.roots(signal);
      if(signal.aborted)return failure("STALE_SELECTION","Selection expired.");
      const discovery=new JetBrainsDiscovery(this.io,settings,roots);
      const enumerated=await discovery.discoverSources(signal,product.id);
      if(signal.aborted)return failure("STALE_SELECTION","Selection expired.");
      if(!enumerated.complete)return failure("LAUNCH_HISTORY_UNAVAILABLE","Current history sources could not be established.");
      const reader=new JetBrainsHistoryReader(this.io,roots.ok?roots.value.home:"");
      const accumulator=new ProjectAccumulator();
      let bytes=this.budget.maxReadBytes,records=this.budget.maxRecords;
      // Bounded reads for this product only. Include every enabled contribution
      // to the selected folded path before resolving launch preferences.
      for(const source of enumerated.sources.filter(s=>s.enabled&&s.productId===product.id)){
        if(signal.aborted)return failure("STALE_SELECTION","Selection expired.");
        if(bytes<=0||records<=0)return failure("LAUNCH_HISTORY_UNAVAILABLE","Foreground history budget exhausted.");
        const limit=Math.min(bytes,DISCOVERY_LIMITS.xmlBytes);
        const result=await reader.read(source,signal,limit);
        if(!result.ok){
          if(source.origin==="auto"&&result.error.code==="PATH_MISSING")continue;
          return failure("LAUNCH_HISTORY_UNAVAILABLE","An enabled history source could not be read.");
        }
        bytes-=result.value.inputBytes??limit;records-=result.value.projects.length;
        if(records<0)return failure("LAUNCH_HISTORY_UNAVAILABLE","Foreground history budget exhausted.");
        accumulator.add(source,result.value.projects.filter(p=>p.normalizedPath?.toLowerCase()===path.toLowerCase()));
      }
      const row=accumulator.items([],settings,new Map()).find(p=>p.productId===product.id&&p.canonicalPath===path);
      if(!row)return failure("PROJECT_HISTORY_CHANGED","Selected project is no longer in current enabled history.");
      // Current explicitly confirmed settings are expected identities, not fresh
      // native evidence. V05/Release lightweight launch only lstat-checks final
      // paths and matches this binding; it does not revalidate native identity.
      let installations:IdeInstallation[]=settings.manualInstallations.flatMap(binding=>{
        const relative=product.launcherRelativePaths[0];
        if(binding.productId!==product.id||!relative||!binding.rootIdentity||!binding.launcherIdentity||this.io.normalizeLocalPath(binding.installRoot)!==binding.installRoot||this.io.normalizeLocalPath(binding.launcherPath)!==binding.launcherPath||win32.join(binding.installRoot,relative)!==binding.launcherPath)return [];
        const candidate:IdeInstallation={id:"",productId:binding.productId,version:"unknown",installRoot:binding.installRoot,launcherPath:binding.launcherPath,rootIdentity:binding.rootIdentity,launcherIdentity:binding.launcherIdentity,validationStatus:"verified",discoverySource:"manual"};
        return [{...candidate,id:stableInstallationId(candidate)}];
      });
      // An explicit chooser or a saved preference outside the manual set uses
      // fresh product discovery. Never redirect a saved preference due to a cold cache.
      const preferred=[settings.preferencesByProduct[product.id],...enumerated.sources.filter(s=>row.sourceIds.includes(s.id)).map(s=>s.preferredInstallationId)].filter(Boolean);
      if(allCandidates||!installations.length||preferred.some(id=>!installations.some(i=>i.id===id))){
        const found=await discovery.discover(signal,product.id);
        if(!found.ok)return found;
        if(found.value.status!=="complete")return failure("LAUNCH_INSTALLATION_UNAVAILABLE","Current installation discovery incomplete.");
        installations=found.value.installations.filter(i=>i.productId===product.id&&i.validationStatus==="verified"&&!!i.rootIdentity&&!!i.launcherIdentity).map(i=>({...i,id:stableInstallationId(i)}));
      }
      installations=[...new Map(installations.map(i=>[i.id,i])).values()];
      if(!installations.length)return failure("INSTALLATION_UNAVAILABLE","No confirmed installation for this product.");
      const probes=new Map<string,{path:string;result:ProjectProbe}>();
      for(const item of accumulator.paths()){
        if(signal.aborted)return failure("STALE_SELECTION","Selection expired.");
        probes.set(item.id,{path:item.path,result:await this.io.probeLocal(item.path,signal)});
      }
      if(signal.aborted)return failure("STALE_SELECTION","Selection expired.");
      let project=accumulator.items(installations,settings,probes).find(p=>p.id===row.id);
      if(!project||project.canonicalPath!==path||project.availability!=="exists"||!project.projectIdentity)return failure("PROJECT_UNAVAILABLE","Selected project directory could not be verified.");
      if(!project.installationIds.length)return failure("INSTALLATION_UNAVAILABLE","No authorized installation for this project.");
      if(!project.defaultInstallationId&&project.installationIds.length===1&&project.installationChoice!=="conflict")project={...project,defaultInstallationId:project.installationIds[0]!};
      perf("launch.foregroundResolve",start,{candidates:installations.length,variants:project.pathVariants?.length??1});
      return {ok:true,value:{project,installations}};
    });
  }
  async scan(settings:SettingsV1,signal:AbortSignal,observer:ScanObserver):Promise<HubScanResult>{
    const rootsAt=performance.now();const roots=await this.io.roots(signal);perf("scanner.roots",rootsAt,{ok:roots.ok});
    const discovery=new JetBrainsDiscovery(this.io,settings,roots);
    const reader=new JetBrainsHistoryReader(this.io,roots.ok?roots.value.home:"");
    const installationAt=performance.now();
    const installationTask=discovery.discover(signal).catch(()=>failure("INSTALL_DISCOVERY_FAILED","Installation discovery failed.")).then(result=>{
      perf("scanner.installations",installationAt,{ok:result.ok,installations:result.ok?result.value.installations.length:0});
      if(!signal.aborted)observer.installations(result);
      return result;
    });
    const sourceTask=async():Promise<SourceDiscoveryResult>=>{
      const enumerateAt=performance.now();const enumerated=await discovery.discoverSources(signal);perf("scanner.enumeration",enumerateAt,{sources:enumerated.sources.length});
      if(!signal.aborted)observer.enumerated(enumerated);
      let callbackFailures=0,healthy=0,failed=0;
      let remainingBytes=this.budget.maxReadBytes,remainingRecords=this.budget.maxRecords,inFlight=0;
      const waiters=new Set<()=>void>();
      const wake=()=>{for(const w of waiters)w();waiters.clear();};
      const historiesAt=performance.now();
      const outcomes=await mapBounded(enumerated.sources.filter(s=>s.enabled),signal,async source=>{
        // Do not reject a healthy source merely because another worker has
        // temporarily reserved bytes it may return on completion.
        while(!signal.aborted&&remainingRecords>0&&remainingBytes<DISCOVERY_LIMITS.xmlBytes&&inFlight>0)await new Promise<void>(resolve=>waiters.add(resolve));
        if(signal.aborted)return {source,absent:false};
        const reserved=Math.min(remainingBytes,DISCOVERY_LIMITS.xmlBytes);
        let result: Awaited<ReturnType<JetBrainsHistoryReader['read']>>;
        if(reserved<=0||remainingRecords<=0)result=failure('SCAN_BUDGET_EXHAUSTED','Scan budget exhausted; source omitted.');
        else {
          remainingBytes-=reserved;inFlight++;
          try{result=await reader.read(source,signal,reserved);}catch{result=failure('HISTORY_READ_FAILED','History source unavailable.');}
          if(result.ok){
            remainingBytes+=Math.max(0,reserved-(result.value.inputBytes??reserved));
            if(result.value.projects.length>remainingRecords)result=failure('SCAN_RECORD_LIMIT','Scan record budget exceeded; source omitted.');
            else remainingRecords-=result.value.projects.length;
          }else if(result.error.code==='PATH_MISSING')remainingBytes+=reserved;
          else if(reserved<DISCOVERY_LIMITS.xmlBytes&&result.error.code==='FILE_TOO_LARGE')result=failure('SCAN_BYTE_LIMIT','Scan byte budget exceeded; source omitted.');
          inFlight--;wake();
        }
        if(signal.aborted)return {source,absent:false};
        const absent=source.origin==="auto"&&!result.ok&&result.error.code==="PATH_MISSING";
        if(!absent){if(result.ok)healthy++;else failed++;}
        try{observer.source(source,result);}catch{callbackFailures++;}
        return {source,absent,...(!absent&&!result.ok?{error:result.error.code}:{})};
      });
      perf("scanner.histories",historiesAt,{healthy,failed,records:this.budget.maxRecords-remainingRecords,bytes:this.budget.maxReadBytes-remainingBytes});
      const diagnostics=[...enumerated.diagnostics];
      for(const outcome of outcomes)if(outcome.error)diagnostics.push({...diagnostic(outcome.error,"History source unavailable."),sourceId:outcome.source.id});
      if(callbackFailures)diagnostics.push(diagnostic("SOURCE_CALLBACK_FAILED","Source consumer failed.",callbackFailures));
      const status=signal.aborted?"cancelled":!healthy&&(failed>0||enumerated.status==="failed")?"failed":
        failed>0||callbackFailures>0||enumerated.status!=="complete"?"partial":"complete";
      return {sources:[...enumerated.sources.filter(s=>!s.enabled),...outcomes.filter(o=>!o.absent).map(o=>o.source)],diagnostics,status,complete:status==="complete"};
    };
    const [sources,installations]=await Promise.all([
      sourceTask().catch(()=>({sources:[],diagnostics:[diagnostic("SOURCE_DISCOVERY_FAILED","History discovery failed.")],status:signal.aborted?"cancelled" as const:"failed" as const,complete:false})),
      installationTask.catch(()=>failure("INSTALL_DISCOVERY_FAILED","Installation consumer failed."))
    ]);
    return {sources,installations,cancelled:signal.aborted};
  }
}
