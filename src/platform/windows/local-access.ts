import { spawn } from "node:child_process";
import { win32 } from "node:path";
import type { Result } from "../../domain/models";
import type { FileProbe } from "../../application/ports";
import type { SettingsFile } from "../../application/hub-ports";
import { SETTINGS_MAX_BYTES } from "../../domain/settings";
import { DISCOVERY_LIMITS, failure } from "../../application/discovery-ports";
import type { WindowsDiscoveryAccess, PathKind, PathCheck, DiscoveryRoots, InstallationRegistration } from "../../application/discovery-ports";
import { WINDOWS_QUERY } from "./windows-query";
import { WINDOWS_NATIVE_SOURCE } from "./native-path";
import type { InstallationInspection } from "../../application/discovery-ports";
const identityValid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{48}$/.test(value);
const deviceValid = (value: unknown): value is string => typeof value === "string" && /^\\Device\\HarddiskVolume[0-9]+$/i.test(value);
const ancestorsValid = (value: unknown): value is string[] => Array.isArray(value) && value.length <= 512 && value.every(identityValid);

const TIMEOUT_MS = 8000;
const OUTPUT_LIMIT = Math.ceil((DISCOVERY_LIMITS.xmlBytes + 1) * 4 / 3) + 64 * 1024;
const COMMAND = Buffer.from(WINDOWS_QUERY, "utf16le").toString("base64");
const invalidSegment = /[<>:"|?*\x00-\x1f]|[. ]$|^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]|CONIN\$|CONOUT\$)(?:\.|$)/i;
/** Pure lexical check. Does not access a drive, expand environment variables or resolve links. */
export function normalizeWindowsPath(value: string): string | null {
  if (typeof value !== "string" || value.length > 1024 || !/^[a-z]:[\\/]/i.test(value)) return null;
  const parts = value.slice(3).split(/[\\/]+/);
  if (parts.some(p => p && p !== "." && p !== ".." && invalidSegment.test(p))) return null;
  const path = win32.normalize(value);
  const root = win32.parse(path).root;
  return path.length === root.length ? path : path.replace(/\\+$/, "");
}
/** Trusted local environment only. No history, metadata or bridge-controlled values.
 * Preserve ordinary profile/locale/temp settings; do not inherit IDE/JVM injection
 * options, arbitrary PATH, Node/Electron flags or arbitrary command overrides. */
export function trustedWindowsEnvironment(bin:string):Record<string,string>|undefined{
  if(process.platform!=="win32")return undefined;
  const root=normalizeWindowsPath(process.env.SystemRoot??"");
  if(!root||root.includes(";")||bin.includes(";"))return undefined;
  const env:Record<string,string>={SystemRoot:root,WINDIR:root,PATH:[bin,win32.join(root,"System32"),root].join(";"),ComSpec:win32.join(root,"System32","cmd.exe")};
  const keep=new Set(["USERPROFILE","USERNAME","USERDOMAIN","APPDATA","LOCALAPPDATA","HOMEDRIVE","HOMEPATH","TEMP","TMP","PROGRAMDATA","PROGRAMFILES","PROGRAMFILES(X86)","PROGRAMW6432","COMMONPROGRAMFILES","COMMONPROGRAMFILES(X86)","COMMONPROGRAMW6432","OS","SYSTEMDRIVE","PROCESSOR_ARCHITECTURE","NUMBER_OF_PROCESSORS","LANG","LC_ALL","LC_CTYPE","SESSIONNAME"]);
  for(const [k,v] of Object.entries(process.env)){const key=k.toUpperCase();if(keep.has(key)&&typeof v==="string"&&!Object.hasOwn(env,key))env[key]=v;}
  return env;
}
import { perf } from "../../application/performance";
type SingleRequest = {op:"consent";kind:"reset"} | {op:"consent";kind:"installation";product:string;root:string;launcher:string} | { op: "settingsRead"; path:string; cache?:true } | { op:"settingsReplace"; path:string; cache?:true; rootIdentity:string; volumeDevice:string; expectedExists:boolean; expected:string; content:string } | { op:"launchCheck"; path:string; launcher:string; project:string; limit:number } | { op: "inspect"; path: string; launcher: string; limit: number } | { op: "roots" | "registry" } | { op: "check"; path: string; kind: PathKind } | { op: "list" | "read"; path: string; limit: number };
type ReadRequest=Extract<SingleRequest,{op:"check"|"inspect"|"settingsRead"}> | {op:"list";path:string;limit:number};
type Request=SingleRequest|{op:"readBatch";items:ReadRequest[]}|{op:"listGroup";paths:string[];limit:number};
type PendingRead={request:ReadRequest;resolve:(result:Result<unknown>)=>void};
export interface LaunchCheck extends InstallationInspection { readonly projectIdentity:string }
type Job = () => Promise<void>;
/** One shared bounded queue per discovery instance; release only on process close. */
export class WindowsDiscoveryIO implements WindowsDiscoveryAccess, FileProbe {
  private active = 0;
  private readonly initialReadSignal=new AbortController().signal;
  private readonly reads=new Map<AbortSignal,PendingRead[]>();
  private pendingReads=0;
  constructor(private readonly batchReads=true){}
  private readonly waiting: Job[] = [];
  normalizeLocalPath(value: string): string | null { return normalizeWindowsPath(value); }
  // Batch only independent read-only calls sharing exactly one cancellation signal.
  // No resident process, no launch/confirmation/write batching, no new physical slots.
  private readRequest<T>(request:ReadRequest,signal:AbortSignal):Promise<Result<T>>{
    if(!this.batchReads||signal.aborted)return this.request<T>(request,signal);
    if(this.pendingReads+this.waiting.length>=DISCOVERY_LIMITS.candidates)return Promise.resolve(failure("IO_QUEUE_LIMIT","Discovery queue limit reached."));
    return new Promise(resolve=>{
      let pending=this.reads.get(signal);
      if(!pending){pending=[];this.reads.set(signal,pending);queueMicrotask(()=>this.flushReads(signal));}
      pending.push({request,resolve:result=>resolve(result as Result<T>)});this.pendingReads++;
    });
  }
  private batchResults(value:unknown,length:number):Result<unknown>[]|undefined{
    if(!Array.isArray(value)||value.length!==length)return undefined;
    const results:Result<unknown>[]=[];
    for(let i=0;i<length;i++){
      const row=value[i],v=row?.result;
      if(row?.index!==i||!v||typeof v!=="object")return undefined;
      if(v.ok===true&&Object.hasOwn(v,"value"))results.push({ok:true,value:v.value});
      else if(v.ok===false&&typeof v.error?.code==="string"&&/^[A-Z_]+$/.test(v.error.code))results.push(failure(v.error.code,"Local operation failed."));
      else return undefined;
    }
    return results;
  }
  private flushReads(signal:AbortSignal):void{
    const pending=this.reads.get(signal);if(!pending)return;
    this.reads.delete(signal);this.pendingReads-=pending.length;
    while(pending.length){
      let bytes=0;const group:PendingRead[]=[];
      while(pending.length&&group.length<4){
        const item=pending[0]!,cost=item.request.op==="inspect"?DISCOVERY_LIMITS.metadataBytes:item.request.op==="settingsRead"?SETTINGS_MAX_BYTES:0;
        if(bytes+cost>6*1024*1024)break;
        bytes+=cost;group.push(pending.shift()!);
      }
      if(group.length===1){const item=group[0]!;void this.request(item.request,signal).then(item.resolve);continue;}
      void this.request<unknown>({op:"readBatch",items:group.map(x=>x.request)},signal).then(result=>{
        if(!result.ok){for(const item of group)item.resolve(result);return;}
        const values=this.batchResults(result.value,group.length);
        for(let i=0;i<group.length;i++)group[i]!.resolve(values?.[i]??failure("WINDOWS_RESPONSE_INVALID","Invalid batch response."));
      });
    }
  }
  private request<T>(request: Request, signal: AbortSignal, settled:()=>void=()=>{}): Promise<Result<T>> {
    if (signal.aborted) {settled();return Promise.resolve(failure("CANCELLED", "Discovery cancelled."));}
    if (this.waiting.length >= DISCOVERY_LIMITS.candidates) {settled();return Promise.resolve(failure("IO_QUEUE_LIMIT", "Discovery queue limit reached."));}
    const queuedAt=performance.now();
    const timed=request.op==="settingsRead"||request.op==="settingsReplace"||request.op==="roots"||request.op==="registry"||request.op==="readBatch"||request.op==="listGroup";
    const stage=request.op==="settingsRead"?(request.cache?"io.cacheRead":"io.settingsRead"):request.op==="settingsReplace"?(request.cache?"io.cacheWrite":"io.settingsWrite"):request.op==="roots"?"io.roots":request.op==="readBatch"?"io.readBatch":request.op==="listGroup"?"io.listGroup":"io.registry";
    return new Promise(resolve => {
      const cancelQueued = (): void => {
        const index=this.waiting.indexOf(job);
        if(index>=0){this.waiting.splice(index,1);clearTimeout(queueTimer);signal.removeEventListener("abort",cancelQueued);settled();resolve(failure("CANCELLED","Operation cancelled."));}
      };
      const job=async():Promise<void>=>{
        clearTimeout(queueTimer);signal.removeEventListener("abort",cancelQueued);
        const executionAt=performance.now();
        if(timed)perf(stage+".queue",queuedAt,{active:this.active,waiting:this.waiting.length,...(request.op==="readBatch"?{items:request.items.length}:request.op==="listGroup"?{items:request.paths.length}:{})});
        try{await this.execute<T>(request,signal,result=>{if(timed)perf(stage+".result",executionAt,{ok:result.ok});resolve(result);});}
        catch{resolve(failure(request.op==="settingsReplace"?"SETTINGS_SAVE_UNCERTAIN":"WINDOWS_IO_UNAVAILABLE","Windows operation failed."));}
        finally{if(timed)perf(stage+".physicalEnd",executionAt);settled();}
      };
      const queueTimer=setTimeout(()=>{
        const index=this.waiting.indexOf(job);
        if(index>=0){this.waiting.splice(index,1);signal.removeEventListener("abort",cancelQueued);settled();resolve(failure("IO_QUEUE_TIMEOUT","Windows operation could not obtain a slot."));}
      },TIMEOUT_MS);
      this.waiting.push(job);signal.addEventListener("abort",cancelQueued,{once:true});
      if(signal.aborted)cancelQueued();
      this.pump();
    });
  }
  private pump(): void {
    while(this.active<DISCOVERY_LIMITS.concurrency&&this.waiting.length){
      const job=this.waiting.shift()!;this.active++;
      void job().finally(()=>{this.active--;this.pump();});
    }
  }
  // The caller can receive a logical timeout before close, but this promise
  // remains pending and the physical slot is NOT released until actual close.
  private execute<T>(request:Request,signal:AbortSignal,notify:(r:Result<T>)=>void):Promise<void>{
    if(signal.aborted){notify(failure("CANCELLED","Operation cancelled."));return Promise.resolve();}
    const system=process.env.SystemRoot,root=system?normalizeWindowsPath(system):null;
    if(process.platform!=="win32"||!root){notify(failure("WINDOWS_UNAVAILABLE","Windows operation unavailable."));return Promise.resolve();}
    const executable=win32.join(root,"System32","WindowsPowerShell","v1.0","powershell.exe");
    const helperEnv=trustedWindowsEnvironment(win32.join(root,"System32"));
    if(!helperEnv){notify(failure("WINDOWS_UNAVAILABLE","Trusted helper environment unavailable."));return Promise.resolve();}
    helperEnv.IDEHUB_NATIVE_SOURCE=WINDOWS_NATIVE_SOURCE;
    return new Promise(done=>{
      // The last synchronous check is the handoff to physical helper execution.
      if(signal.aborted){notify(failure("CANCELLED","Operation cancelled."));done();return;}
      const child=spawn(executable,["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",COMMAND],{
        shell:false,windowsHide:true,cwd:win32.join(root,"System32"),stdio:["pipe","pipe","pipe"],env:helperEnv
      });
      let reason:string|undefined, size=0;
      const chunks:Buffer[]=[];
      let cleanupFailed=false,stderrTail="";
      const cleanupMarker="SETTINGS_TEMP_CLEANUP_FAILED";
      const withCleanup=(message:string)=>cleanupFailed?message+" ["+cleanupMarker+"]":message;
      const failureCode=(code:string):string=>request.op==="settingsReplace"?"SETTINGS_SAVE_UNCERTAIN":code;
      const stop=(code:string):void=>{
        reason??=code;
        try{if(!child.kill())reason="IO_TERMINATION_UNCONFIRMED";}catch{reason="IO_TERMINATION_UNCONFIRMED";}
        notify(failure(failureCode(reason),"Windows operation did not complete."));
      };
      const abort=():void=>stop("CANCELLED");
      const timer=setTimeout(()=>stop("IO_TIMEOUT"),request.op==="consent"?60_000:TIMEOUT_MS);
      // Once a write helper has started, session exit must not kill it or mask its outcome.
      // The existing timeout / protocol failure handling still reports uncertain commits.
      if(request.op!=="settingsReplace")signal.addEventListener("abort",abort,{once:true});
      const parse=(content:string):Result<unknown>=>{
        try{
          const p:unknown=JSON.parse(content);
          if(!p||typeof p!=="object"||!("ok" in p))throw Error();
          if(p.ok===true&&"value" in p)return {ok:true,value:p.value};
          if(p.ok===false&&"error" in p&&p.error&&typeof p.error==="object"&&"code" in p.error&&typeof p.error.code==="string"&&/^[A-Z_]+$/.test(p.error.code))return failure(p.error.code,"Local operation failed.");
        }catch{/* invalid protocol */}
        return failure("WINDOWS_RESPONSE_INVALID","Invalid Windows response.");
      };
      child.stdout.on("data",(chunk:Buffer)=>{
        if(reason)return;
        size+=chunk.length;
        if(size>OUTPUT_LIMIT){stop("IO_OUTPUT_LIMIT");return;}
        chunks.push(chunk);
      });
      child.stderr.on("data",(chunk:Buffer)=>{
        if(request.op!=="settingsReplace"||cleanupFailed)return;
        const combined=stderrTail+chunk.toString("utf8");
        cleanupFailed=combined.includes(cleanupMarker);stderrTail=combined.slice(-(cleanupMarker.length-1));
      });
      child.stdin.on("error",()=>stop("WINDOWS_IO_UNAVAILABLE"));
      child.on("error",()=>{reason??="WINDOWS_IO_UNAVAILABLE";notify(failure(failureCode(reason),"Windows operation failed."));});
      child.once("close",code=>{
        clearTimeout(timer);signal.removeEventListener("abort",abort);
        if(reason||code!==0){notify(failure(failureCode(reason??"WINDOWS_IO_UNAVAILABLE"),withCleanup("Windows operation failed.")));done();return;}
        const result=parse(Buffer.concat(chunks).toString("utf8").trim());
        if(result.ok)notify({ok:true,value:result.value as T});
        else if(request.op==="settingsReplace"&&result.error.code!=="SETTINGS_CONFLICT")notify(failure("SETTINGS_SAVE_UNCERTAIN",withCleanup("Settings commit status unknown.")));
        else notify(failure(result.error.code,withCleanup(result.error.message)));
        done();
      });
      const input=JSON.stringify(request)+"\n";
      child.stdin.end(input,"utf8");
      if(request.op!=="settingsReplace"&&signal.aborted)abort();
    });
  }
  async check(value: string, kind: PathKind, signal: AbortSignal): Promise<PathCheck> {
    const path = this.normalizeLocalPath(value);
    if (!path) return { availability: "unknown", reason: "UNSUPPORTED_PATH" };
    const result = await this.readRequest<PathCheck>({ op: "check", path, kind }, signal);
    if (!result.ok) return { availability: "unknown", reason: result.error.code };
    const checked = result.value;
    if (checked?.availability === "exists" && checked.path === path && checked.kind === kind && identityValid(checked.identity) && ancestorsValid(checked.ancestors) && deviceValid(checked.volumeDevice)) return checked;
    if ((checked?.availability === "missing" || checked?.availability === "unknown") && typeof checked.reason === "string") return checked;
    return { availability: "unknown", reason: "WINDOWS_RESPONSE_INVALID" };
  }
  async probeLocal(value: string, signal: AbortSignal): Promise<{ availability: PathCheck["availability"]; reason?: string; identity?:string }> {
    const checked = await this.check(value, "directory", signal);
    return checked.availability === "exists" ? { availability: "exists", identity:checked.identity } : checked;
  }
  async listDirectories(value: string, limit: number, signal: AbortSignal): Promise<Result<{ names: readonly string[]; truncated: boolean }>> {
    const path = this.normalizeLocalPath(value);
    if (!path) return failure("UNSUPPORTED_PATH", "Unsupported directory path.");
    if (!Number.isInteger(limit) || limit < 1 || limit > DISCOVERY_LIMITS.candidates) return failure("INVALID_LIMIT", "Directory limit invalid.");
    const result = await this.readRequest<{ names: string[]; truncated: boolean }>({ op: "list", path, limit }, signal);
    return this.directoryResult(result,limit);
  }
  private directoryResult(result:Result<unknown>,limit:number):Result<{names:readonly string[];truncated:boolean}>{
    if(!result.ok)return result;
    const v=result.value as {names:unknown;truncated:unknown}|null;
    if (!Array.isArray(v?.names) || v.names.length > limit || !v.names.every(n => typeof n === "string") || typeof v.truncated !== "boolean") return failure("WINDOWS_RESPONSE_INVALID", "Directory result invalid.");
    const names = (v.names as string[]).filter(n => n.length > 0 && n !== "." && n !== ".." && !/[\\/]/.test(n) && !invalidSegment.test(n));
    return { ok: true, value: { names, truncated: v.truncated || names.length !== v.names.length } };
  }
  async listDirectoriesGroup(values:readonly string[],limit:number,signal:AbortSignal):Promise<readonly Result<{names:readonly string[];truncated:boolean;visited:number}>[]>{
    const paths=values.map(v=>this.normalizeLocalPath(v));
    const invalid=()=>failure("INVALID_LIMIT","Invalid grouped directory request.");
    if(paths.some(p=>p===null)||paths.length<1||paths.length>8||!Number.isInteger(limit)||limit<1||limit>DISCOVERY_LIMITS.candidates)return values.map(invalid);
    const result=await this.request<unknown>({op:"listGroup",paths:paths as string[],limit},signal);
    if(!result.ok)return values.map(()=>result);
    const decoded=this.batchResults(result.value,paths.length);
    if(!decoded)return values.map(()=>failure("WINDOWS_RESPONSE_INVALID","Invalid grouped directory response."));
    let remaining=limit;
    const out:Result<{names:readonly string[];truncated:boolean;visited:number}>[]=[];
    for(const item of decoded){
      if(remaining===0){
        if(item.ok||item.error.code!=="SCAN_DIRECTORY_LIMIT")return values.map(()=>failure("WINDOWS_RESPONSE_INVALID","Invalid grouped directory budget."));
        out.push(item);continue;
      }
      if(!item.ok&&item.error.code==="SCAN_DIRECTORY_LIMIT")return values.map(()=>failure("WINDOWS_RESPONSE_INVALID","Invalid grouped directory budget."));
      const validated=this.directoryResult(item,remaining);
      if(item.ok){
        if(!validated.ok)return values.map(()=>failure("WINDOWS_RESPONSE_INVALID","Invalid grouped directory result."));
        const visited=(item.value as {names:unknown[]}).names.length;
        remaining-=visited;out.push({ok:true,value:{...validated.value,visited}});
      }else{out.push(item);}
    }
    return out;
  }
  async readUtf8(value: string, maxBytes: number, signal: AbortSignal): Promise<Result<string>> {
    const path = this.normalizeLocalPath(value);
    if (!path) return failure("UNSUPPORTED_PATH", "Unsupported file path.");
    if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > DISCOVERY_LIMITS.xmlBytes) return failure("INVALID_LIMIT", "File limit invalid.");
    let result = await this.request<string>({ op: "read", path, limit: maxBytes }, signal);
    if (!result.ok && result.error.code === "FILE_CHANGED" && !signal.aborted) {
      await new Promise<void>(resolve => setTimeout(resolve, 50));
      result = await this.request<string>({ op: "read", path, limit: maxBytes }, signal);
    }
    if (!result.ok) return result;
    if (typeof result.value !== "string" || result.value.length > Math.ceil(maxBytes / 3) * 4) return failure("FILE_TOO_LARGE", "File exceeds size limit.");
    try {
      const bytes = Buffer.from(result.value, "base64");
      if (bytes.length > maxBytes) return failure("FILE_TOO_LARGE", "File exceeds size limit.");
      return { ok: true, value: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
    } catch { return failure("INVALID_UTF8", "File is not valid UTF-8."); }
  }
  async inspectInstallation(root: string, launcher: string, signal: AbortSignal): Promise<Result<InstallationInspection>> {
    const path = this.normalizeLocalPath(root);
    if (!path || !/^bin[\\/][a-z]+64\.exe$/.test(launcher)) return failure("INSTALL_PATH_INVALID", "Invalid installation inspection.");
    const result = await this.readRequest<InstallationInspection>({ op: "inspect", path, launcher: launcher.replaceAll("/", "\\"), limit: DISCOVERY_LIMITS.metadataBytes }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (typeof v?.metadata !== "string" || v.metadata.length > Math.ceil(DISCOVERY_LIMITS.metadataBytes / 3) * 4 || !identityValid(v.rootIdentity) || !identityValid(v.launcherIdentity) || !ancestorsValid(v.ancestors) || !deviceValid(v.volumeDevice)) return failure("WINDOWS_RESPONSE_INVALID", "Invalid installation response.");
    try {
      const bytes = Buffer.from(v.metadata,"base64");
      if (bytes.length > DISCOVERY_LIMITS.metadataBytes) return failure("FILE_TOO_LARGE","Metadata exceeds size limit.");
      return { ok: true, value: { ...v, metadata: new TextDecoder("utf-8",{fatal:true}).decode(bytes) } };
    } catch { return failure("INVALID_UTF8","Invalid metadata encoding."); }
  }
  /** The directory argument is host-owned and bound at construction, never UI input. */
  settingsFile(dataRoot:string,slot:"settings"|"projectCache"="settings"):SettingsFile{
    const path=this.normalizeLocalPath(dataRoot);
    const cache=slot==="projectCache"?{cache:true as const}:{};
    const fail=()=>failure("SETTINGS_ROOT_INVALID","Plugin settings directory is unavailable.");
    let bound:{rootIdentity:string;volumeDevice:string}|undefined;
    let pendingWrite=false;
    return {
      read:async()=>{
        if(!path)return fail();
        if(pendingWrite)return failure("SETTINGS_RECOVERY_PENDING","Previous settings helper has not physically ended.");
        const result=await this.readRequest<{content:string|null;rootIdentity:string;volumeDevice:string}>({op:"settingsRead",path,...cache},this.initialReadSignal);
        if(!result.ok)return result;
        const v=result.value;
        if(!v||!identityValid(v.rootIdentity)||!deviceValid(v.volumeDevice))return failure("WINDOWS_RESPONSE_INVALID","Settings directory identity unavailable.");
        if(bound&&(bound.rootIdentity!==v.rootIdentity||bound.volumeDevice.toLowerCase()!==v.volumeDevice.toLowerCase()))return failure("SETTINGS_ROOT_CHANGED","Plugin settings directory changed; restart the host instance.");
        bound={rootIdentity:v.rootIdentity,volumeDevice:v.volumeDevice};
        if(v.content===null)return {ok:true,value:null};
        if(typeof v.content!=="string"||v.content.length>Math.ceil(SETTINGS_MAX_BYTES/3)*4)return failure("SETTINGS_TOO_LARGE","Settings exceed the size limit.");
        try{
          const bytes=Buffer.from(v.content,"base64");
          if(bytes.length>SETTINGS_MAX_BYTES||bytes.toString("base64")!==v.content)return failure("SETTINGS_ENCODING_INVALID","Invalid settings encoding.");
          return {ok:true,value:new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(bytes)};
        }catch{return failure("SETTINGS_ENCODING_INVALID","Invalid settings encoding.");}
      },
      replace:async(expected,content,writeSignal)=>{
        if(writeSignal.aborted)return failure("CANCELLED","Settings operation cancelled before writing.");
        if(!path||!bound)return fail();
        if(pendingWrite)return failure("SETTINGS_SAVE_UNCERTAIN","Previous settings helper has not physically ended.");
        if(Buffer.byteLength(content,"utf8")>SETTINGS_MAX_BYTES||expected!==null&&Buffer.byteLength(expected,"utf8")>SETTINGS_MAX_BYTES)return failure("SETTINGS_TOO_LARGE","Settings exceed the size limit.");
        pendingWrite=true;
        const result=await this.request<true>({op:"settingsReplace",path,...cache,...bound,expectedExists:expected!==null,expected:expected===null?"":Buffer.from(expected,"utf8").toString("base64"),content:Buffer.from(content,"utf8").toString("base64")},writeSignal,()=>{pendingWrite=false;});
        if(result.ok&&result.value!==true)return failure("SETTINGS_SAVE_UNCERTAIN","Settings commit status unknown.");
        return result;
      }
    };
  }
  /** Trusted composition only; callers cannot choose dialog content or return its answer. */
  async consent(request:{kind:"reset"}|{kind:"installation";product:string;root:string;launcher:string},signal:AbortSignal):Promise<Result<true>>{
    const result=await this.request<boolean>({op:"consent",...request},signal);
    if(!result.ok)return result;
    return result.value===true?{ok:true,value:true}:failure("CONFIRMATION_CANCELLED","Native confirmation was not granted.");
  }
  async checkLaunch(root:string,launcher:string,project:string,signal:AbortSignal):Promise<Result<LaunchCheck>>{
    const path=this.normalizeLocalPath(root),projectPath=this.normalizeLocalPath(project);
    if(!path||path!==root||!projectPath||projectPath!==project||!/^bin[\\/][a-z]+64\.exe$/.test(launcher))return failure("UNSUPPORTED_PATH","Launch path is not supported.");
    const result=await this.request<LaunchCheck>({op:"launchCheck",path,launcher:launcher.replaceAll("/","\\"),project:projectPath,limit:DISCOVERY_LIMITS.metadataBytes},signal);
    if(!result.ok)return result;
    const v=result.value;
    if(!v||!identityValid(v.rootIdentity)||!identityValid(v.launcherIdentity)||!identityValid(v.projectIdentity)||!ancestorsValid(v.ancestors)||!deviceValid(v.volumeDevice)||typeof v.metadata!=="string"||v.metadata.length>Math.ceil(DISCOVERY_LIMITS.metadataBytes/3)*4)return failure("WINDOWS_RESPONSE_INVALID","Invalid launch check.");
    try{
      const bytes=Buffer.from(v.metadata,"base64");
      if(bytes.length>DISCOVERY_LIMITS.metadataBytes||bytes.toString("base64")!==v.metadata)return failure("WINDOWS_RESPONSE_INVALID","Invalid metadata encoding.");
      return {ok:true,value:{...v,metadata:new TextDecoder("utf-8",{fatal:true}).decode(bytes)}};
    }catch{return failure("WINDOWS_RESPONSE_INVALID","Invalid launch check.");}
  }
  async roots(signal: AbortSignal): Promise<Result<DiscoveryRoots>> {
    const result = await this.request<DiscoveryRoots>({ op: "roots" }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (typeof v?.home !== "string" || typeof v.roaming !== "string" || typeof v.local !== "string" || !Array.isArray(v.programFiles) || !v.programFiles.every(p => typeof p === "string")) return failure("WINDOWS_RESPONSE_INVALID", "Known folders unavailable.");
    return result;
  }
  async registrations(signal: AbortSignal): Promise<Result<{ entries: readonly InstallationRegistration[]; truncated: boolean; incomplete: boolean; successfulViews: number; failedViews: number }>> {
    const result = await this.request<{ entries: InstallationRegistration[]; truncated: boolean; incomplete: boolean; successfulViews: number; failedViews: number }>({ op: "registry" }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (!Array.isArray(v?.entries) || v.entries.length > DISCOVERY_LIMITS.candidates || typeof v.truncated !== "boolean" || typeof v.incomplete !== "boolean" || !Number.isInteger(v.successfulViews) || !Number.isInteger(v.failedViews) || v.successfulViews < 0 || v.failedViews < 0 || v.successfulViews + v.failedViews !== 4 || !v.entries.every(e => e !== null && typeof e === "object" && (e.scope === "hklm" || e.scope === "hkcu") && typeof e.displayName === "string" && typeof e.installRoot === "string")) return failure("WINDOWS_RESPONSE_INVALID", "Registry result invalid.");
    return result;
  }
}
