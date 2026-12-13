import { spawn } from "node:child_process";
import { win32 } from "node:path";
import type { IdeInstallation, Result, SettingsV1 } from "../../domain/models";
import type { LaunchResult } from "../../application/ports";
import type { AuthorizedLauncher, LaunchAuthorization } from "../../application/hub-ports";
import { failure } from "../../application/discovery-ports";
import { normalizeWindowsPath, trustedWindowsEnvironment } from "./local-access";
import type { WindowsDiscoveryIO } from "./local-access";

export interface InstallationRevalidator {
  revalidate(installation:IdeInstallation,settings:SettingsV1,signal:AbortSignal):Promise<Result<{installation:IdeInstallation;launcherRelative:string;productCodes:readonly string[];systemRoot?:{identity:string;volumeDevice:string}}>>;
}
const sameIdentity=(a:IdeInstallation,b:IdeInstallation):boolean =>
  a.productId===b.productId&&a.installRoot===b.installRoot&&a.launcherPath===b.launcherPath&&a.rootIdentity===b.rootIdentity&&a.launcherIdentity===b.launcherIdentity&&!!a.rootIdentity&&!!a.launcherIdentity&&b.validationStatus==="verified";
export type LaunchProcess=(exe:string,args:readonly string[],cwd:string,env:Readonly<Record<string,string>>)=>Promise<LaunchResult>;

/** Ordinary name-based Windows spawn under the approved trusted-local model.
 * No await between the final application guard and this call. */
export const spawnVerifiedProcess:LaunchProcess=(exe,args,cwd,env)=>new Promise(resolve=>{
  try{
    const child=spawn(exe,[...args],{shell:false,windowsVerbatimArguments:false,cwd,env:{...env},detached:true,stdio:"ignore",windowsHide:false});
    let settled=false;
    const finish=(result:LaunchResult)=>{if(!settled){settled=true;clearTimeout(timer);resolve(result);}};
    // Do not kill an IDE after OS acceptance. Timeout is explicitly uncertain.
    const timer=setTimeout(()=>{child.unref();finish(failure("LAUNCH_ACCEPTANCE_UNKNOWN","Process acceptance could not be established; check before retrying."));},8000);
    child.on("error",()=>finish(failure("LAUNCH_FAILED","Windows rejected the launch request.")));
    child.once("spawn",()=>{child.unref();finish({ok:true,value:{accepted:true}});});
  }catch{resolve(failure("LAUNCH_FAILED","Windows rejected the launch request."));}
});
export class WindowsProjectLauncher implements AuthorizedLauncher {
  constructor(private readonly io:WindowsDiscoveryIO,private readonly verifier:InstallationRevalidator,private readonly processLaunch?:LaunchProcess){}
  async launch(request:LaunchAuthorization):Promise<LaunchResult>{
    const execute=this.processLaunch;
    if(!execute)return failure("LAUNCH_REVIEW_REQUIRED","Execution adapter is not enabled.");
    const {installation,project,settings,signal,stillCurrent}=request;
    if(!stillCurrent()||signal.aborted)return failure("STALE_SELECTION","Selection expired.");
    if(project.availability!=="exists"||!project.projectIdentity||installation.productId!==project.productId||installation.validationStatus!=="verified"||!project.installationIds.includes(installation.id))return failure("INSTALLATION_UNAVAILABLE","Selection is not authorized.");
    const fresh=await this.verifier.revalidate(installation,settings,signal);
    if(!fresh.ok)return fresh;
    if(!sameIdentity(installation,fresh.value.installation))return failure("INSTALL_RECONFIRM_REQUIRED","Installation identity or authorization changed.");
    const root=normalizeWindowsPath(installation.installRoot),path=normalizeWindowsPath(project.canonicalPath);
    if(!root||root!==installation.installRoot||!path||path!==project.canonicalPath||!/^bin[\\/][a-z]+64\.exe$/.test(fresh.value.launcherRelative))return failure("UNSUPPORTED_PATH","Launch path is not supported.");
    const exe=win32.join(root,fresh.value.launcherRelative),cwd=win32.dirname(exe);
    if(exe!==installation.launcherPath||normalizeWindowsPath(exe)!==exe)return failure("INSTALL_RECONFIRM_REQUIRED","Installation launcher changed.");
    const env=trustedWindowsEnvironment(cwd);
    if(!env)return failure("LAUNCH_ENVIRONMENT_UNAVAILABLE","Trusted launch environment unavailable.");
    if(!stillCurrent()||signal.aborted)return failure("STALE_SELECTION","Selection expired.");
    // One final native inspection of installation and project on fixed NTFS.
    // It releases handles before returning; this is not final image attestation.
    const checked=await this.io.checkLaunch(root,fresh.value.launcherRelative,path,signal);
    if(!checked.ok)return checked;
    const v=checked.value;
    if(v.rootIdentity!==installation.rootIdentity||v.launcherIdentity!==installation.launcherIdentity)return failure("INSTALL_RECONFIRM_REQUIRED","Installation identity changed.");
    if(v.projectIdentity!==project.projectIdentity)return failure("PROJECT_IDENTITY_CHANGED","Project identity changed; refresh before launching.");
    const systemRoot=fresh.value.systemRoot;
    if(systemRoot&&(!v.ancestors.includes(systemRoot.identity)||v.volumeDevice.toLowerCase()!==systemRoot.volumeDevice.toLowerCase()))return failure("INSTALL_RECONFIRM_REQUIRED","System installation root identity changed.");
    let data:unknown;try{data=JSON.parse(v.metadata);}catch{return failure("INSTALL_METADATA_INVALID","Installation metadata invalid.");}
    if(!data||typeof data!=="object"||!("productCode" in data)||typeof data.productCode!=="string"||!fresh.value.productCodes.includes(data.productCode))return failure("INSTALL_PRODUCT_MISMATCH","Installation product changed.");
    if(!stillCurrent()||signal.aborted)return failure("STALE_SELECTION","Selection expired.");
    return execute(exe,[path],cwd,env);
  }
}
