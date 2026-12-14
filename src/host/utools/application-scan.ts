import { perf } from "../../application/performance";
import type { SettingsV1 } from "../../domain/models";
import type { HubScanner, ScanObserver, HubScanResult, ScanBudget } from "../../application/hub-ports";
import type { SourceDiscoveryResult } from "../../application/discovery-ports";
import { DISCOVERY_LIMITS, diagnostic, failure, mapBounded } from "../../application/discovery-ports";
import { JetBrainsDiscovery } from "../../providers/jetbrains/discovery";
import { JetBrainsHistoryReader } from "../../providers/jetbrains/history";
import type { WindowsDiscoveryIO } from "../../platform/windows/local-access";

/** Production scan consumes each read synchronously and retains only lightweight
 * source summaries here, rather than CH02's isolated array of all RawProject data. */
export class JetBrainsApplicationScanner implements HubScanner {
  constructor(private readonly io:WindowsDiscoveryIO,private readonly budget:ScanBudget){
    if(!Number.isSafeInteger(budget.maxReadBytes)||budget.maxReadBytes<1||budget.maxReadBytes>DISCOVERY_LIMITS.candidates*DISCOVERY_LIMITS.xmlBytes||!Number.isSafeInteger(budget.maxRecords)||budget.maxRecords<1||budget.maxRecords>DISCOVERY_LIMITS.candidates*DISCOVERY_LIMITS.entries)throw new Error('Invalid scan budget');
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
