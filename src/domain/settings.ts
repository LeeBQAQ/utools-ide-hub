import type { HistorySource, ManualInstallation, Result, SettingsV1, Version } from "./models";
export const SETTINGS_MAX_BYTES = 1024 * 1024;
const MAX_ITEMS = 200;
const record = (v:unknown): v is Record<string,unknown> => typeof v==="object" && v!==null && !Array.isArray(v);
const text = (v:unknown,max=2048): v is string => typeof v==="string" && v.length>0 && v.length<=max && !/[\x00-\x1f]/.test(v);
const identity = (v:unknown):v is string => typeof v==="string" && /^[0-9a-f]{48}$/.test(v);
const product = (v:unknown):v is string => text(v,64) && /^[a-z][a-z0-9-]*$/.test(v);
const version = (v:unknown):v is Version => v==="unknown" || record(v) && ["major","minor","patch"].every(k=>typeof v[k]==="number" && Number.isInteger(v[k]) && Number(v[k])>=0 && Number(v[k])<=9999) && (v.revision===undefined||typeof v.revision==="number"&&Number.isInteger(v.revision)&&v.revision>=0&&v.revision<=9999) && (v.channel==="stable"||v.channel==="eap");
const array = (v:unknown):v is unknown[] => Array.isArray(v) && v.length<=MAX_ITEMS;
const bad = (code:string,message:string):Result<SettingsV1> => ({ok:false,error:{code,message}});
export function defaultSettings():SettingsV1 {
  return {schemaVersion:1,manualSources:[],manualInstallations:[],disabledSourceIds:[],preferencesByProduct:Object.create(null) as Record<string,string>,hideMissing:true};
}
/** Strict runtime decode; reconstruct only known fields and reject incompatible values. */
export function decodeSettings(v:unknown):Result<SettingsV1> {
  if (!record(v)) return bad("SETTINGS_SCHEMA_UNDETERMINED","Settings schema cannot be established; read-only.");
  if (typeof v.schemaVersion!=="number"||!Number.isSafeInteger(v.schemaVersion)||v.schemaVersion<1)return bad("SETTINGS_SCHEMA_UNDETERMINED","Invalid settings schema; read-only.");
  if (v.schemaVersion!==1) return bad("SETTINGS_VERSION_UNSUPPORTED","Unsupported settings version; read-only.");
  if (!array(v.manualSources)||!array(v.manualInstallations)||!array(v.disabledSourceIds)||!record(v.preferencesByProduct)||typeof v.hideMissing!=="boolean") return bad("SETTINGS_CORRUPT","Invalid settings structure.");
  const manualSources:HistorySource[]=[];
  const ids=new Set<string>();
  for (const s of v.manualSources) {
    if (!record(s)||!text(s.id)||!product(s.productId)||!version(s.version)||!text(s.xmlPath,1024)||s.origin!=="manual"||typeof s.enabled!=="boolean"||(s.preferredInstallationId!==undefined&&!text(s.preferredInstallationId))||ids.has(s.id)) return bad("SETTINGS_CORRUPT","Invalid manual source.");
    ids.add(s.id);manualSources.push({id:s.id,productId:s.productId,version:s.version==="unknown"?"unknown":{major:s.version.major,minor:s.version.minor,patch:s.version.patch,...(s.version.revision===undefined?{}:{revision:s.version.revision}),channel:s.version.channel},xmlPath:s.xmlPath,origin:"manual",enabled:s.enabled,...(s.preferredInstallationId===undefined?{}:{preferredInstallationId:s.preferredInstallationId})});
  }
  const manualInstallations:ManualInstallation[]=[];
  const installations=new Set<string>();
  for (const i of v.manualInstallations) {
    if (!record(i)||!product(i.productId)||!text(i.installRoot,1024)||!text(i.launcherPath,1024)||(i.rootIdentity!==undefined&&!identity(i.rootIdentity))||(i.launcherIdentity!==undefined&&!identity(i.launcherIdentity))||(i.rootIdentity===undefined)!==(i.launcherIdentity===undefined)) return bad("SETTINGS_CORRUPT","Invalid manual installation.");
    const key=i.productId+":"+i.installRoot;
    if(installations.has(key))return bad("SETTINGS_CORRUPT","Duplicate manual installation.");
    installations.add(key);manualInstallations.push({productId:i.productId,installRoot:i.installRoot,launcherPath:i.launcherPath,...(i.rootIdentity===undefined?{}:{rootIdentity:i.rootIdentity,launcherIdentity:i.launcherIdentity as string})});
  }
  if (!v.disabledSourceIds.every(x=>text(x))) return bad("SETTINGS_CORRUPT","Invalid disabled sources.");
  const disabledSourceIds=[...new Set(v.disabledSourceIds as string[])];
  const preferencesByProduct:Record<string,string>=Object.create(null) as Record<string,string>;
  const pairs=Object.entries(v.preferencesByProduct);
  if(pairs.length>MAX_ITEMS)return bad("SETTINGS_CORRUPT","Too many preferences.");
  for(const [k,val] of pairs){if(!product(k)||!text(val))return bad("SETTINGS_CORRUPT","Invalid product preference.");preferencesByProduct[k]=val;}
  return {ok:true,value:{schemaVersion:1,manualSources,manualInstallations,disabledSourceIds,preferencesByProduct,hideMissing:v.hideMissing}};
}
export function decodeSettingsText(content:string):Result<SettingsV1>{
  if(new TextEncoder().encode(content).length>SETTINGS_MAX_BYTES)return bad("SETTINGS_TOO_LARGE","Settings exceed the size limit.");
  // Preserve raw content for CAS; tolerate one UTF-8 BOM only in the parsing view.
  try{return decodeSettings(JSON.parse(content.replace(/^\uFEFF/,"")));}catch{return bad("SETTINGS_SCHEMA_UNDETERMINED","Settings schema cannot be established; read-only.");}
}
