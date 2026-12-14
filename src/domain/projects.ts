import type { Availability, HistorySource, IdeInstallation, ProjectItem, RawProject, SettingsV1, Version } from "./models";

const fold = (s: string): string => s.toLowerCase();
const cmp = (a: string,b: string): number => a < b ? -1 : a > b ? 1 : 0;
const validTime = (n: number | null | undefined): number | null => typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : null;
export function activity(raw: RawProject): number | null {
  const a = validTime(raw.openedAt), b = validTime(raw.activatedAt);
  return a === null ? b : b === null ? a : Math.max(a,b);
}
function newer(a: number | null,b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b-a;
}
function basename(path: string): string { return path.replace(/[\\/]+$/,"").split(/[\\/]/).pop() || path; }
export type ProjectProbe = { readonly availability: Availability; readonly reason?: string; readonly identity?:string };
interface Contribution { readonly source: HistorySource; readonly time: number | null }
interface Group {
  readonly id: string;
  readonly productId: string;
  readonly local: boolean;
  canonicalPath: string;
  displayPath: string;
  displayName: string;
  last: number | null;
  representativeKey: string;
  contributions: Map<string,Contribution>;
  variants:Set<string>;
}
export type InstallationChoice = { readonly candidateIds: readonly string[]; readonly defaultId?: string; readonly reason: "none" | "source" | "product" | "version" | "choose" | "conflict" };
/** Stable for the same inspected object pair, independent of case/alias representative.
 * Missing old IDs never silently bind to a new object. Not an authorization token. */
export function stableInstallationId(item: IdeInstallation): string {
  return item.rootIdentity && item.launcherIdentity && item.validationStatus !== "invalid"
    ? item.productId + ":object:" + item.rootIdentity + ":" + item.launcherIdentity
    : item.productId + ":path:" + item.installRoot;
}
function stableVersion(v: Version): v is Exclude<Version,"unknown"> { return v !== "unknown" && v.channel === "stable"; }
function compareVersion(a: Exclude<Version,"unknown">,b: Exclude<Version,"unknown">): number {
  return b.major-a.major || b.minor-a.minor || b.patch-a.patch || (b.revision??0)-(a.revision??0);
}
export function chooseInstallation(product: string, contributions: readonly Contribution[], installations: readonly IdeInstallation[], settings: SettingsV1): InstallationChoice {
  const candidates = installations.filter(i => i.productId === product && i.validationStatus === "verified" && !!i.rootIdentity && !!i.launcherIdentity);
  const ids = [...new Set(candidates.map(i => i.id))].sort(cmp);
  const available = new Set(ids);
  if (!ids.length) return {candidateIds: ids,reason:"none"};
  const paired = [...new Set(contributions.map(c => c.source.preferredInstallationId).filter((id): id is string => !!id && available.has(id)))];
  if (paired.length > 1) return {candidateIds:ids,reason:"conflict"};
  if (paired.length === 1) return {candidateIds:ids,defaultId:paired[0]!,reason:"source"};
  const preferred = settings.preferencesByProduct[product];
  if (preferred && available.has(preferred)) return {candidateIds:ids,defaultId:preferred,reason:"product"};
  let bestTime: number | null = null;
  for (const c of contributions) if (c.time !== null && (bestTime === null || c.time > bestTime)) bestTime=c.time;
  const latest = bestTime === null ? [] : contributions.filter(c => c.time === bestTime);
  const lines = new Set(latest.map(c => c.source.version === "unknown" ? "unknown" : c.source.version.major+"."+c.source.version.minor));
  const line = lines.size === 1 && !lines.has("unknown") ? [...lines][0] : undefined;
  const stable = candidates.flatMap(i => stableVersion(i.version) ? [{i,v:i.version}] : []);
  const matching = line ? stable.filter(x => x.v.major+"."+x.v.minor === line) : [];
  const ranked = (matching.length ? matching : stable).sort((a,b) => compareVersion(a.v,b.v) || cmp(a.i.id,b.i.id));
  if (!ranked.length || (ranked[1] && compareVersion(ranked[0]!.v,ranked[1].v) === 0)) return {candidateIds:ids,reason:"choose"};
  return {candidateIds:ids,defaultId:ranked[0]!.i.id,reason:"version"};
}
/** Incremental fold; raw XML and duplicate RawProject objects need not be retained. */
export class ProjectAccumulator {
  private readonly groups = new Map<string,Group>();
  add(source: HistorySource, records: readonly RawProject[]): void {
    if (!source.enabled) return;
    for (const raw of records) {
      if (raw.sourceId !== source.id || !raw.rawPath) continue;
      // Only CH02's normalized path is eligible for a local probe. Never derive
      // authorization from the folded key or attempt to access a rejected raw path.
      const local = !!raw.normalizedPath && !raw.pathIssue;
      const canonical = local ? raw.normalizedPath! : raw.rawPath;
      const id = source.productId+":"+(local ? "local:" : "unknown:")+fold(canonical.replaceAll("/","\\"));
      const at = activity(raw);
      const name = raw.displayName?.trim() || basename(canonical);
      const representativeKey = JSON.stringify([fold(name),name,fold(canonical),canonical,raw.rawPath,source.id]);
      let g = this.groups.get(id);
      if (!g) {
        g = {id,productId:source.productId,local,canonicalPath:canonical,displayPath:raw.rawPath,displayName:name,last:at,representativeKey,contributions:new Map(),variants:new Set()};
        this.groups.set(id,g);
      } else if (newer(at,g.last) < 0 || (at === g.last && cmp(representativeKey,g.representativeKey) < 0)) {
        g.last=at;g.canonicalPath=canonical;g.displayPath=raw.rawPath;g.displayName=name;g.representativeKey=representativeKey;
      }
      g.variants.add(canonical);
      const previous=g.contributions.get(source.id);
      if (!previous || newer(at,previous.time)<0) g.contributions.set(source.id,{source,time:at});
    }
  }
  paths(): readonly {id:string;path:string}[] {
    return [...this.groups.values()].filter(g => g.local).flatMap(g => [...g.variants].sort(cmp).map(path=>({id:JSON.stringify([g.id,path]),path})));
  }
  items(installations: readonly IdeInstallation[],settings: SettingsV1,probes: ReadonlyMap<string,{path:string;result:ProjectProbe}>): ProjectItem[] {
    return [...this.groups.values()].map(g => {
      const variants=[...g.variants].sort(cmp);
      const evidence=variants.map(path=>probes.get(JSON.stringify([g.id,path]))?.result);
      const representative=probes.get(JSON.stringify([g.id,g.canonicalPath]))?.result;
      const agreed=variants.length===1||evidence.every(p=>p?.availability==="exists"&&!!p.identity&&p.identity===representative?.identity);
      const state: ProjectProbe = !g.local ? {availability:"unknown",reason:"UNSUPPORTED_LOCAL_PATH"} :
        evidence.some(p=>!p) ? {availability:"unknown",reason:"PROBE_PENDING"} :
        !agreed ? {availability:"unknown",reason:"PATH_IDENTITY_COLLISION"} :
        representative??{availability:"unknown",reason:"PROBE_PENDING"};
      const choice=chooseInstallation(g.productId,[...g.contributions.values()],installations,settings);
      const unavailablePreferenceIds=[...new Set([...g.contributions.values()].map(c=>c.source.preferredInstallationId).concat(settings.preferencesByProduct[g.productId]).filter((id):id is string=>!!id&&!choice.candidateIds.includes(id)))].sort(cmp);
      return {id:g.id,productId:g.productId,canonicalPath:g.canonicalPath,displayPath:g.displayPath,displayName:g.displayName,lastActivityAt:g.last,
        sourceIds:[...g.contributions.keys()].sort(cmp),pathVariants:variants,installationIds:state.reason==='PATH_IDENTITY_COLLISION'?[]:choice.candidateIds,
        ...(choice.defaultId&&state.reason!=='PATH_IDENTITY_COLLISION' ? {defaultInstallationId:choice.defaultId} : {}),
        ...(state.availability==="exists"&&state.identity?{projectIdentity:state.identity}:{}),installationChoice:choice.reason,...(unavailablePreferenceIds.length?{unavailablePreferenceIds}:{}),availability:state.availability,...(state.reason ? {availabilityReason:state.reason} : {})};
    }).sort(compareProjects);
  }
}
export function compareProjects(a:ProjectItem,b:ProjectItem):number {
  return newer(a.lastActivityAt,b.lastActivityAt) || cmp(fold(a.displayName),fold(b.displayName)) || cmp(fold(a.canonicalPath),fold(b.canonicalPath)) || cmp(a.productId,b.productId) || cmp(a.id,b.id);
}
export function queryProjects(items: readonly ProjectItem[], query:string, hideMissing:boolean, productNames:Readonly<Record<string,string>>, productId?:string): ProjectItem[] {
  const words=fold(query.trim()).split(/\s+/u).filter(Boolean);
  return items.filter(item => {
    if ((hideMissing && item.availability==="missing") || (productId && item.productId!==productId)) return false;
    const haystack=fold([item.displayName,item.displayPath,item.canonicalPath,item.productId,productNames[item.productId]??"",...(item.pathVariants??[])].join("\n"));
    return words.every(word => haystack.includes(word));
  });
}
