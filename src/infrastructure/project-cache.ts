import { createHash } from "node:crypto";
import type { ProjectCache, CachedProjects, SettingsFile } from "../application/hub-ports";
import type { ProjectItem, SettingsV1 } from "../domain/models";

const MAX_BYTES=1024*1024,MAX_ITEMS=10_000,MAX_AGE=7*24*60*60*1000;
type Row=Pick<ProjectItem,"productId"|"displayName"|"displayPath"|"canonicalPath"|"lastActivityAt"|"availability">;
type Envelope={schemaVersion:1;settingsKey:string;savedAt:number;rows:Row[]};
const record=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);
const text=(v:unknown,max:number):v is string=>typeof v==="string"&&v.length>0&&v.length<=max&&!/[\p{Cc}\p{Cf}]/u.test(v);
const key=(settings:SettingsV1)=>createHash("sha256").update(JSON.stringify(settings)).digest("hex");
function row(v:unknown):Row|undefined{
  if(!record(v)||!text(v.productId,64)||!/^[a-z][a-z0-9-]*$/.test(v.productId)||!text(v.displayName,1024)||!text(v.displayPath,4096)||!text(v.canonicalPath,4096)||
    !(v.lastActivityAt===null||typeof v.lastActivityAt==="number"&&Number.isSafeInteger(v.lastActivityAt)&&v.lastActivityAt>0&&v.lastActivityAt<=8.64e15)||
    (v.availability!=="exists"&&v.availability!=="missing"&&v.availability!=="unknown"))return undefined;
  return {productId:v.productId,displayName:v.displayName,displayPath:v.displayPath,canonicalPath:v.canonicalPath,lastActivityAt:v.lastActivityAt,availability:v.availability};
}
function decode(raw:string|null):Envelope|undefined{
  if(!raw||Buffer.byteLength(raw,"utf8")>MAX_BYTES)return undefined;
  try{
    const v:unknown=JSON.parse(raw);
    if(!record(v)||v.schemaVersion!==1||typeof v.settingsKey!=="string"||!/^[0-9a-f]{64}$/.test(v.settingsKey)||typeof v.savedAt!=="number"||!Number.isSafeInteger(v.savedAt)||v.savedAt<=0||v.savedAt>Date.now()||Date.now()-v.savedAt>MAX_AGE||!Array.isArray(v.rows)||v.rows.length>MAX_ITEMS)return undefined;
    const rows:Row[]=[];
    for(const item of v.rows){const r=row(item);if(!r)return undefined;rows.push(r);}
    return {schemaVersion:1,settingsKey:v.settingsKey,savedAt:v.savedAt,rows};
  }catch{return undefined;}
}
/** Fixed local file; cached strings are display-only, never paths to open or launch. */
export class LocalProjectCache implements ProjectCache{
  private raw:string|null|undefined;
  constructor(private readonly file:SettingsFile){}
  settingsKey(settings:SettingsV1):string{return key(settings);}
  async read():Promise<CachedProjects|undefined>{
    const r=await this.file.read();
    if(!r.ok){this.raw=undefined;return undefined;}
    this.raw=r.value;
    const data=decode(r.value);if(!data)return undefined;
    return {settingsKey:data.settingsKey,projects:data.rows.map((r,i)=>({...r,id:"cache:"+i,sourceIds:[],installationIds:[],availabilityReason:"CACHED_DISPLAY_ONLY"}))};
  }
  async write(settings:SettingsV1,projects:readonly ProjectItem[],signal:AbortSignal):Promise<void>{
    if(signal.aborted||projects.length>MAX_ITEMS)return;
    const rows:Row[]=[];
    let bytes=256; // envelope headroom; the final UTF-8 limit is checked again below.
    for(const p of projects){const r=row(p);if(!r)return;bytes+=Buffer.byteLength(JSON.stringify(r),"utf8")+1;if(bytes>MAX_BYTES)return;rows.push(r);}
    if(this.raw===undefined){await this.read();if(this.raw===undefined)return;}
    if(signal.aborted)return;
    const settingsKey=key(settings),old=decode(this.raw);
    // Avoid rewriting an unchanged projection on every open. Refresh the age daily.
    if(old&&old.settingsKey===settingsKey&&Date.now()-old.savedAt<24*60*60*1000&&JSON.stringify(old.rows)===JSON.stringify(rows))return;
    const content=JSON.stringify({schemaVersion:1,settingsKey,savedAt:Date.now(),rows});
    if(Buffer.byteLength(content,"utf8")>MAX_BYTES)return;
    const result=await this.file.replace(this.raw,content,signal);
    this.raw=result.ok?content:undefined;
  }
}
