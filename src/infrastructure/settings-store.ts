import type { Result, SettingsV1 } from "../domain/models";
import { decodeSettings, decodeSettingsText, defaultSettings, SETTINGS_MAX_BYTES } from "../domain/settings";
import type { HubSettingsStore, SettingsFile, SettingsLoad } from "../application/hub-ports";
import { diagnostic, failure } from "../application/discovery-ports";

/** One serialized, optimistic-CAS store per plugin instance. No generic filesystem API. */
export class LocalSettingsStore implements HubSettingsStore {
  private tail:Promise<unknown>=Promise.resolve();
  private expected:string|null=null;
  private loaded=false;
  private writable=false;
  private resettable=false;
  constructor(private readonly file:SettingsFile){}
  private serial<T>(fn:()=>Promise<T>):Promise<T>{
    const next=this.tail.then(fn,fn);this.tail=next.catch(()=>undefined);return next;
  }
  load():Promise<SettingsLoad>{return this.serial(async()=>{
    this.loaded=true;this.writable=false;this.resettable=false;
    const raw=await this.file.read().catch(()=>failure("SETTINGS_READ_FAILED","Settings unavailable."));
    if(!raw.ok)return {settings:defaultSettings(),writable:false,resettable:false,diagnostic:diagnostic(raw.error.code,"Settings unavailable; read-only.")};
    this.expected=raw.value;
    if(raw.value===null){this.writable=this.resettable=true;return {settings:defaultSettings(),writable:true,resettable:true};}
    const decoded=decodeSettingsText(raw.value);
    if(!decoded.ok){
      // Only positively identified corrupt v1 can be reset. Unknown or
      // unparseable schema remains read-only; never guess the version.
      this.resettable=decoded.error.code==="SETTINGS_CORRUPT";
      return {settings:defaultSettings(),writable:false,resettable:this.resettable,diagnostic:diagnostic(decoded.error.code,decoded.error.message)};
    }
    this.writable=this.resettable=true;
    return {settings:decoded.value,writable:true,resettable:true};
  });}
  private async write(next:SettingsV1,signal:AbortSignal):Promise<Result<true>>{
    if(signal.aborted)return failure("CANCELLED","Settings operation cancelled before writing.");
    const checked=decodeSettings(next);
    if(!checked.ok)return checked;
    const content=JSON.stringify(checked.value,null,2)+"\n";
    if(new TextEncoder().encode(content).length>SETTINGS_MAX_BYTES)return failure("SETTINGS_TOO_LARGE","Settings exceed the size limit.");
    const result=await this.file.replace(this.expected,content,signal).catch(()=>failure("SETTINGS_SAVE_UNCERTAIN","Settings commit status unknown."));
    if(result.ok){this.expected=content;this.writable=this.resettable=true;}
    // Conflict cannot be resolved by blindly overwriting the external version.
    if(!result.ok&&(result.error.code==="SETTINGS_CONFLICT"||result.error.code==="SETTINGS_SAVE_UNCERTAIN")){this.writable=this.resettable=false;}
    return result;
  }
  save(next:SettingsV1,signal:AbortSignal):Promise<Result<true>>{return this.serial(async()=>{
    if(signal.aborted)return failure("CANCELLED","Settings operation cancelled before writing.");
    if(!this.loaded||!this.writable)return failure("SETTINGS_READ_ONLY","Settings are read-only.");
    return this.write(next,signal);
  });}
  reset(confirmed:boolean,signal:AbortSignal):Promise<Result<true>>{return this.serial(async()=>{
    if(signal.aborted)return failure("CANCELLED","Settings operation cancelled before writing.");
    if(confirmed!==true)return failure("CONFIRMATION_REQUIRED","Confirm reset first.");
    if(!this.loaded||!this.resettable)return failure("SETTINGS_READ_ONLY","Settings cannot be reset safely.");
    return this.write(defaultSettings(),signal);
  });}
}
