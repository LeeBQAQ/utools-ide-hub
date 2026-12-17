import { spawn } from "node:child_process";
import { lstatSync } from "node:fs";
import { win32 } from "node:path";
import type { LaunchResult } from "../../application/ports";
import type { AuthorizedLauncher, LaunchAuthorization } from "../../application/hub-ports";
import { failure } from "../../application/discovery-ports";
import { normalizeWindowsPath, trustedWindowsEnvironment } from "./local-access";

// Fixed, path-free diagnostics. Never surface raw Node error messages or stacks.
const SPAWN_ERROR_CODES=new Set(["ENOENT","EACCES","EPERM","EINVAL","UNKNOWN","EUNKNOWN","ENOMEM","EMFILE","ENFILE","ENOTDIR","EISDIR","ENOEXEC","ENOSYS","E2BIG","EBADF","ENOBUFS","EIO","ENOTSUP","ERR_INVALID_ARG_VALUE","ERR_INVALID_ARG_TYPE","ERR_OUT_OF_RANGE"]);
function spawnFailure(error:unknown,phase:"SYNC"|"EVENT"):LaunchResult{
  const raw=error&&typeof error==="object"&&"code" in error?error.code:undefined;
  const code=typeof raw==="string"&&SPAWN_ERROR_CODES.has(raw)?raw:"UNCLASSIFIED";
  const errno=error&&typeof error==="object"&&"errno" in error?error.errno:undefined;
  const detail=typeof errno==="number"&&Number.isSafeInteger(errno)&&Math.abs(errno)<=65535?":"+errno:"";
  return failure("LAUNCH_FAILED","Windows rejected the launch request. [LAUNCH_SPAWN_"+phase+":"+code+detail+"]");
}
const LAUNCH_PENDING_TIMEOUT_MS=60_000;
export class LightweightWindowsLauncher implements AuthorizedLauncher {
  private pending:object|undefined;
  constructor(private readonly enabled:boolean,private readonly relativeFor:(id:string)=>string|undefined){}
  /** Session out/suspend releases the pending token; a later finish cannot clear a newer launch. */
  resetPending():void{this.pending=undefined;}
  async launch(request:LaunchAuthorization):Promise<LaunchResult>{
    if(!this.enabled)return failure("LAUNCH_REVIEW_REQUIRED","Execution adapter is not enabled.");
    if(this.pending)return failure("BUSY","A previous launch is pending.");
    const {installation,project,settings,signal,stillCurrent}=request;
    const root=normalizeWindowsPath(installation.installRoot),path=normalizeWindowsPath(project.canonicalPath);
    const relative=this.relativeFor(installation.productId);
    if(!root||root!==installation.installRoot||!path||path!==project.canonicalPath||!relative||project.productId!==installation.productId||!project.installationIds.includes(installation.id)||installation.validationStatus!=="verified")return failure("INSTALLATION_UNAVAILABLE","Selection is not authorized.");
    const exe=win32.join(root,relative),cwd=win32.dirname(exe);
    const binding=settings.manualInstallations.find(b=>b.productId===installation.productId&&normalizeWindowsPath(b.installRoot)===root);
    if(!binding||binding.launcherPath!==exe||installation.launcherPath!==exe||!binding.rootIdentity||!binding.launcherIdentity||binding.rootIdentity!==installation.rootIdentity||binding.launcherIdentity!==installation.launcherIdentity)return failure("INSTALL_CONFIRMATION_REQUIRED","Confirm the IDE executable path in settings before launch.");
    if(/[%!^&|<>()"\x00-\x1f]/.test(exe+path)||path.endsWith("\\")||exe.endsWith("\\"))return failure("UNSUPPORTED_PATH","Path contains unsupported shell characters.");
    const env=trustedWindowsEnvironment(cwd);
    if(!env)return failure("LAUNCH_ENVIRONMENT_UNAVAILABLE","Trusted launch environment unavailable.");
    try{if(!lstatSync(exe).isFile()||!lstatSync(path).isDirectory())return failure("PROJECT_UNAVAILABLE","IDE executable or project directory unavailable.");}
    catch{return failure("PROJECT_UNAVAILABLE","IDE executable or project directory unavailable.");}
    if(!stillCurrent()||signal.aborted)return failure("STALE_SELECTION","Selection expired.");
    const token={};this.pending=token;
    return new Promise(resolve=>{
      let settled=false,timer:ReturnType<typeof setTimeout>|undefined;
      const resolveOnce=(result:LaunchResult):void=>{if(settled)return;settled=true;resolve(result);};
      const release=():void=>{if(this.pending===token)this.pending=undefined;clearTimeout(timer);};
      timer=setTimeout(()=>{release();resolveOnce(failure("LAUNCH_ACCEPTANCE_UNKNOWN","Process acceptance could not be established; check before retrying."));},LAUNCH_PENDING_TIMEOUT_MS);
      try{
        const child=spawn(env.ComSpec!,["/d","/v:off","/s","/c",'start "" "'+exe+'" "'+path+'"'],{windowsVerbatimArguments:true,cwd,env,windowsHide:true,detached:true,stdio:"ignore"});
        child.once("spawn",()=>{child.unref();resolveOnce({ok:true,value:{accepted:true}});});
        child.once("error",error=>{release();resolveOnce(spawnFailure(error,"EVENT"));});
        child.once("exit",()=>{release();});
      }catch(error){release();resolveOnce(spawnFailure(error,"SYNC"));}
    });
  }
}
