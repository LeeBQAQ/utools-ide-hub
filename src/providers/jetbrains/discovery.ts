import type { HistorySource, IdeInstallation, ManualInstallation, Result, ScanDiagnostic, SettingsV1 } from "../../domain/models";
import type { DiscoveryResult, InstallationDiscovery } from "../../application/ports";
import type { DiscoveryRoots, HistorySourceDiscovery, SourceDiscoveryResult, WindowsDiscoveryAccess, PathCheck } from "../../application/discovery-ports";
import { DISCOVERY_LIMITS, diagnostic, mapBounded } from "../../application/discovery-ports";
import { configProduct, installProduct, productByCode, productById, parseVersion, toolboxProduct } from "./products";
import type { ProductDefinition } from "./products";

const limit = DISCOVERY_LIMITS.candidates;
const key = (value: string): string => value.toLowerCase();
const child = (base: string, ...names: string[]): string => base.replace(/[\\/]+$/, "") + "\\" + names.join("\\");
const isWithin = (base: string, target: string): boolean => key(target).startsWith(key(base).replace(/\\+$/, "") + "\\");
const sourceKey = (productId: string, path: string): string => productId + ":" + key(path);
// Lexical source keys are not authorization identities. Installation candidates
// with different spellings are validated independently before identity deduplication.
const installationKey = (productId: string, path: string): string => productId + ":" + path;
type CheckedRoot = Extract<PathCheck, { availability: "exists" }>;
function pathFailure(diags: ScanDiagnostic[], code: string, message: string): void {
  if (code !== "PATH_MISSING") diags.push(diagnostic(code, message));
}
type Candidate = {
  product: ProductDefinition;
  root: string;
  origin: IdeInstallation["discoverySource"];
  systemRegistered: boolean;
  manual?: ManualInstallation;
  containerHint?: boolean;
};

export class JetBrainsDiscovery implements HistorySourceDiscovery, InstallationDiscovery {
  constructor(private readonly io: WindowsDiscoveryAccess, private readonly settings: SettingsV1, private readonly knownRoots: Result<DiscoveryRoots>) {}
  async discoverSources(signal: AbortSignal,productId?:string): Promise<SourceDiscoveryResult> {
    const diagnostics: ScanDiagnostic[] = [];
    const candidates = new Map<string, HistorySource>();
    let complete = true;
    let successfulInputs = 0;
    const add = (source: HistorySource): void => {
      if(productId!==undefined&&source.productId!==productId)return;
      const path = this.io.normalizeLocalPath(source.xmlPath);
      if (!path || !/\\recentProjects\.xml$/i.test(path) || !productById(source.productId)) {
        diagnostics.push(diagnostic("SOURCE_INVALID", "Unsupported history source path or product."));
        complete = false;
        return;
      }
      const id = sourceKey(source.productId, path);
      if (!candidates.has(id) && candidates.size >= limit) { complete = false; return; }
      const enabled = source.enabled && !this.settings.disabledSourceIds.includes(id) && !this.settings.disabledSourceIds.includes(source.id);
      if (!candidates.has(id) || source.origin === "manual") candidates.set(id, { ...source, id, xmlPath: path, enabled });
    };
    for (const source of this.settings.manualSources.slice(0, limit)) add({ ...source, origin: "manual" });
    if (candidates.size) successfulInputs++;
    if (this.settings.manualSources.length > limit) complete = false;
    if (!this.knownRoots.ok) {
      complete = false;
      diagnostics.push(diagnostic(this.knownRoots.error.code, "Standard configuration roots unavailable."));
    } else {
      let remaining = limit;
      for (const family of ["JetBrains","Google"] as const) {
        if(productId!==undefined&&productById(productId)?.configFamily!==family)continue;
        if (signal.aborted) break;
        const roaming = this.io.normalizeLocalPath(this.knownRoots.value.roaming);
        if (!roaming) { complete = false; diagnostics.push(diagnostic("ROOT_UNKNOWN","Configuration root unavailable.")); break; }
        const base = child(roaming, family);
        if (remaining <= 0) { complete = false; break; }
        const listed = await this.io.listConfigDirectories(base, remaining, signal);
        if (!listed.ok) {
          pathFailure(diagnostics, listed.error.code, "Configuration root unavailable.");
          if (listed.error.code !== "PATH_MISSING") complete = false;
          else successfulInputs++;
          continue;
        }
        successfulInputs++;
        remaining -= listed.value.visited;
        if (listed.value.truncated) complete = false;
        for (const name of [...listed.value.names].sort((a,b) => a.localeCompare(b))) {
          const match = configProduct(name, family);
          if (!match) continue;
          const path = child(base, name, "options", "recentProjects.xml");
          add({ id: sourceKey(match.product.id,path), productId: match.product.id, version: match.version, xmlPath: path, origin: "auto", enabled: true });
        }
      }
    }
    // Enumeration returns candidate locations. Read workers check and consume each
    // source directly; no all-candidate precheck barrier and no duplicate path reopen.
    const status = signal.aborted ? "cancelled" : complete ? "complete" : successfulInputs ? "partial" : "failed";
    if (status === "partial" || status === "failed") diagnostics.push(diagnostic("SOURCE_DISCOVERY_PARTIAL", "Some configuration candidates were unavailable or limited."));
    return { sources: [...candidates.values()], diagnostics, complete: status === "complete", status };
  }

  async discover(signal: AbortSignal,productId?:string): Promise<DiscoveryResult> {
    const diagnostics: ScanDiagnostic[] = [];
    const candidates = new Map<string, Candidate>();
    let limited = false;
    let successfulInputs = 0, failedInputs = 0;
    const add = (product: ProductDefinition, rawRoot: string, origin: Candidate["origin"], manual?: ManualInstallation, containerHint = false): void => {
      if(productId!==undefined&&product.id!==productId)return;
      const root = this.io.normalizeLocalPath(rawRoot);
      if (!root) { failedInputs++; diagnostics.push(diagnostic("INSTALL_PATH_INVALID","Unsupported installation root.")); return; }
      const id = installationKey(product.id, root);
      const previous = candidates.get(id);
      if (previous) {
        if (!containerHint) previous.containerHint = false;
        if (origin === "hklm") previous.systemRegistered = true;
        if (manual) { previous.manual = manual; previous.origin = "manual"; }
        else if (!previous.manual && origin === "hklm") previous.origin = origin;
        return;
      }
      if (candidates.size >= limit) { limited = true; return; }
      candidates.set(id, { product, root, origin, systemRegistered: origin === "hklm", containerHint, ...(manual ? { manual } : {}) });
    };
    for (const manual of this.settings.manualInstallations.slice(0,limit)) {
      const product = productById(manual.productId);
      if (product) add(product,manual.installRoot,"manual",manual);
      else { failedInputs++; diagnostics.push(diagnostic("INSTALL_PRODUCT_UNKNOWN","Unknown manual installation product.")); }
    }
    if (this.settings.manualInstallations.length > limit) limited = true;
    const registrations = await this.io.registrations(signal);
    if (!registrations.ok) { failedInputs++; diagnostics.push(diagnostic(registrations.error.code,"Installation registry unavailable; scanning standard roots.")); }
    else {
      successfulInputs += registrations.value.successfulViews;
      failedInputs += registrations.value.failedViews;
      if (registrations.value.truncated || registrations.value.incomplete) { limited = true; diagnostics.push(diagnostic("REGISTRY_PARTIAL","Registry scan incomplete or limited.")); }
      for (const row of registrations.value.entries) {
        const p = installProduct(row.displayName);
        if (p) add(p,row.installRoot,row.scope);
      }
    }
    const programRoots: string[] = [];
    const checkedProgramRoots: CheckedRoot[] = [];
    let visited = 0;
    // All enumerated directory names consume the same shared visit budget.
    const consume = (result:Result<{readonly names:readonly string[];readonly truncated:boolean;readonly visited?:number}>):readonly string[] => {
      if (!result.ok) {
        if (result.error.code === "SCAN_DIRECTORY_LIMIT") limited = true;
        else if (result.error.code === "PATH_MISSING") successfulInputs++;
        else { failedInputs++; pathFailure(diagnostics,result.error.code,"Installation scan root unavailable."); }
        return [];
      }
      successfulInputs++;
      visited += result.value.visited??result.value.names.length;
      if (result.value.truncated) limited = true;
      return [...result.value.names].sort((a,b) => a.localeCompare(b));
    };
    const list = async (base: string):Promise<readonly string[]> => {
      if(signal.aborted)return [];
      const remaining=limit-visited;
      if(remaining<=0){limited=true;return [];}
      return consume(await this.io.listDirectories(base,remaining,signal));
    };
    const direct = (base: string, origin: Candidate["origin"], names:readonly string[]):void => {
      for (const name of names) {
        const product = origin === "toolbox" ? toolboxProduct(name) : installProduct(name);
        if (product) add(product,child(base,name),origin);
      }
    };
    if (this.knownRoots.ok) {
      for (const p of this.knownRoots.value.programFiles) {
        const path = this.io.normalizeLocalPath(p);
        if (!path) { failedInputs++; diagnostics.push(diagnostic("ROOT_UNKNOWN","System installation root unavailable.")); continue; }
        if (!programRoots.includes(path)) programRoots.push(path);
      }
      const local = this.io.normalizeLocalPath(this.knownRoots.value.local);
      // Keep fixed-root traversal order and its shared budget. Native grouping
      // compiles once but still opens and closes each root independently.
      const fixed:{base:string;origin:Candidate["origin"]}[]=[];
      if(local)fixed.push({base:child(local,"Programs"),origin:"toolbox"});
      else { failedInputs++; diagnostics.push(diagnostic("ROOT_UNKNOWN","User installation root unavailable.")); }
      if (!programRoots.length) { failedInputs++; diagnostics.push(diagnostic("ROOT_UNKNOWN","System installation roots unavailable.")); }
      const checks=await mapBounded(programRoots,signal,base=>this.io.check(base,"directory",signal));
      for(const checked of checks){
        if(checked.availability==="exists")checkedProgramRoots.push(checked);
        else if(checked.availability!=="missing"){failedInputs++;diagnostics.push(diagnostic(checked.reason,"System installation root identity unavailable."));}
      }
      for(const base of programRoots)fixed.push({base:child(base,"JetBrains"),origin:"standard"},{base:child(base,"Android"),origin:"standard"});
      const legacy=local?child(local,"JetBrains","Toolbox","apps"):undefined;
      const paths=[...fixed.map(x=>x.base),...(legacy?[legacy]:[])];
      const listed: (readonly string[])[]=[];
      if(this.io.listDirectoriesGroup){
        for(let i=0;i<paths.length&&!signal.aborted;i+=8){
          const group=paths.slice(i,i+8),remaining=limit-visited;
          if(remaining<=0){limited=true;break;}
          const results=await this.io.listDirectoriesGroup(group,remaining,signal);
          for(const result of results)listed.push(consume(result));
        }
      }else{
        for(const base of paths)listed.push(await list(base));
      }
      for(let i=0;i<fixed.length;i++){const item=fixed[i]!;direct(item.base,item.origin,listed[i]??[]);}
      if (legacy) {
        for (const name of listed[fixed.length]??[]) {
          const product = toolboxProduct(name);
          if (!product||productId!==undefined&&product.id!==productId) continue;
          const productRoot = child(legacy,name);
          // Legacy layout: product / channel / build. Also accept an install at
          // the product root or directly under a numeric build directory.
          add(product,productRoot,"toolbox",undefined,true);
          for (const branch of await list(productRoot)) {
            const branchRoot = child(productRoot,branch);
            if (/^\d{2,4}\.\d+/.test(branch)) add(product,branchRoot,"toolbox");
            else if (/^ch-\d+$/i.test(branch)) {
              for (const build of await list(branchRoot)) if (/^\d{2,4}\.\d+/.test(build)) add(product,child(branchRoot,build),"toolbox");
            }
          }
        }
      }
    } else { failedInputs++; diagnostics.push(diagnostic(this.knownRoots.error.code,"Known installation roots unavailable.")); }
    if (limited) diagnostics.push(diagnostic("INSTALL_SCAN_LIMIT","Installation candidate or directory scan limit reached."));
    const validated = await mapBounded([...candidates.values()],signal,async candidate => {
      try {
        const result = await this.validate(candidate,checkedProgramRoots,signal);
        return result;
      } catch {
        return { installation: this.invalid(candidate), diagnostics: [diagnostic("INSTALL_VALIDATION_FAILED","Installation candidate could not be validated.")], accessible: false };
      }
    });
    const byIdentity = new Map<string, IdeInstallation>();
    const invalid: IdeInstallation[] = [];
    const rank = (item: IdeInstallation): number => (item.validationStatus === "verified" ? 10 : 0) + (item.discoverySource === "manual" ? 3 : item.discoverySource === "hklm" ? 2 : item.discoverySource === "hkcu" ? 1 : 0);
    for (const item of validated) {
      diagnostics.push(...item.diagnostics);
      if (item.accessible) successfulInputs++;
      else failedInputs++;
      const installation = item.installation;
      if (!installation) continue;
      if (installation.validationStatus === "invalid" || !installation.rootIdentity || !installation.launcherIdentity) { invalid.push(installation); continue; }
      const identity = installation.productId + ":" + installation.rootIdentity + ":" + installation.launcherIdentity;
      const previous = byIdentity.get(identity);
      if (!previous || rank(installation) > rank(previous) || rank(installation) === rank(previous) && installation.id < previous.id) byIdentity.set(identity,installation);
    }
    const installations = [...byIdentity.values(), ...invalid];
    const status = signal.aborted ? "cancelled" : !successfulInputs ? "failed" : failedInputs || limited ? "partial" : "complete";
    if (status === "failed") diagnostics.push(diagnostic("INSTALL_DISCOVERY_FAILED","No installation discovery input completed."));
    return { ok: true, value: { installations, diagnostics, status, successfulInputs, failedInputs } };
  }

  /** Re-establish the exact candidate's current authorization without scanning unrelated roots. */
  async revalidateInstallation(selected:IdeInstallation,signal:AbortSignal):Promise<Result<{installation:IdeInstallation;launcherRelative:string;productCodes:readonly string[];systemRoot?:{identity:string;volumeDevice:string}}>>{
    const reject=(code:string,message:string)=>({ok:false as const,error:{code,message}});
    const product=productById(selected.productId),root=this.io.normalizeLocalPath(selected.installRoot);
    if(!product||!root||root!==selected.installRoot||signal.aborted)return reject("INSTALLATION_UNAVAILABLE","Installation unavailable.");
    const manual=this.settings.manualInstallations.find(i=>i.productId===product.id&&this.io.normalizeLocalPath(i.installRoot)===root);
    const systemRoots:CheckedRoot[]=[];
    let registered=false;
    if(!manual){
      if(!this.knownRoots.ok)return reject("INSTALLATION_UNAVAILABLE","System installation roots unavailable.");
      const registrations=await this.io.registrations(signal);
      if(!registrations.ok)return registrations;
      registered=registrations.value.entries.some(row=>row.scope==="hklm"&&installProduct(row.displayName)?.id===product.id&&this.io.normalizeLocalPath(row.installRoot)===root);
      if(!registered)return reject("INSTALLATION_UNAVAILABLE","Current system registration not found.");
      for(const value of this.knownRoots.value.programFiles){
        const normalized=this.io.normalizeLocalPath(value);
        if(!normalized||!isWithin(normalized,root))continue;
        const checked=await this.io.check(normalized,"directory",signal);
        if(checked.availability==="exists")systemRoots.push(checked);
      }
    }
    if(signal.aborted)return reject("CANCELLED","Installation verification cancelled.");
    const validated=await this.validate({product,root,origin:manual?"manual":"hklm",systemRegistered:registered,...(manual?{manual}:{})},systemRoots,signal);
    const installation=validated.installation;
    if(!installation||installation.validationStatus!=="verified"||installation.rootIdentity!==selected.rootIdentity||installation.launcherIdentity!==selected.launcherIdentity||installation.launcherPath!==selected.launcherPath)return reject("INSTALL_RECONFIRM_REQUIRED","Current installation no longer matches the authorized candidate.");
    if(!manual){
      // validate already required an actual ancestor. Return the exact evidence
      // for the held launch inspection, not a fresh lexical trust assertion.
      const inspect=await this.io.inspectInstallation(root,product.launcherRelativePaths[0]!,signal);
      if(!inspect.ok)return inspect;
      if(inspect.value.rootIdentity!==installation.rootIdentity||inspect.value.launcherIdentity!==installation.launcherIdentity)return reject("INSTALL_RECONFIRM_REQUIRED","Installation identity changed.");
      const systemRoot=systemRoots.find(r=>key(r.volumeDevice)===key(inspect.value.volumeDevice)&&inspect.value.ancestors.includes(r.identity));
      if(!systemRoot)return reject("INSTALL_RECONFIRM_REQUIRED","System installation root identity changed.");
      return {ok:true,value:{installation,launcherRelative:product.launcherRelativePaths[0]!,productCodes:product.codes,systemRoot:{identity:systemRoot.identity,volumeDevice:systemRoot.volumeDevice}}};
    }
    return {ok:true,value:{installation,launcherRelative:product.launcherRelativePaths[0]!,productCodes:product.codes}};
  }
  /** Inspect an explicitly chosen root before confirmation; never grants trust.
   *  CH04 may display this result and persist the verified triple only after user confirmation. */
  async inspectManualInstallation(productId: string, rawRoot: string, signal: AbortSignal): Promise<Result<{ installation: IdeInstallation; diagnostics: readonly ScanDiagnostic[] }>> {
    const product = productById(productId);
    const root = this.io.normalizeLocalPath(rawRoot);
    if (!product || !root) return { ok: false, error: { code: "INSTALL_PATH_INVALID", message: "Unsupported manual installation root or product." } };
    if (signal.aborted) return { ok: false, error: { code: "CANCELLED", message: "Installation inspection cancelled." } };
    try {
      const checked = await this.validate({ product, root, origin: "manual", systemRegistered: false },[],signal);
      if (signal.aborted) return { ok: false, error: { code: "CANCELLED", message: "Installation inspection cancelled." } };
      if (!checked.installation) return { ok: false, error: { code: "INSTALL_VALIDATION_FAILED", message: "Installation unavailable." } };
      return { ok: true, value: { installation: checked.installation, diagnostics: checked.diagnostics } };
    } catch {
      return { ok: false, error: { code: "INSTALL_VALIDATION_FAILED", message: "Installation unavailable." } };
    }
  }
  private invalid(candidate: Candidate): IdeInstallation {
    const launcherPath = child(candidate.root,candidate.product.launcherRelativePaths[0]!);
    return { id: installationKey(candidate.product.id,candidate.root), productId: candidate.product.id, version: "unknown", installRoot: candidate.root, launcherPath, discoverySource: candidate.origin, validationStatus: "invalid" };
  }
  private async validate(candidate: Candidate, programRoots: readonly CheckedRoot[], signal: AbortSignal): Promise<{ installation?: IdeInstallation; diagnostics: ScanDiagnostic[]; accessible: boolean }> {
    const diagnostics: ScanDiagnostic[] = [];
    const base = this.invalid(candidate);
    const launcher = this.io.normalizeLocalPath(base.launcherPath);
    if (!launcher || !isWithin(candidate.root,launcher)) return { installation: base, diagnostics: [diagnostic("INSTALL_LAUNCHER_INVALID","Launcher mapping invalid.")], accessible: false };
    const inspected = await this.io.inspectInstallation(candidate.root,candidate.product.launcherRelativePaths[0]!,signal);
    if (!inspected.ok) {
      if (inspected.error.code === "PATH_MISSING" && candidate.containerHint && !candidate.manual && !candidate.systemRegistered && candidate.origin !== "hkcu") return { diagnostics, accessible: true };
      diagnostics.push(diagnostic(inspected.error.code,"Installation metadata or launcher unavailable."));
      return { installation: base, diagnostics, accessible: inspected.error.code === "PATH_MISSING" };
    }
    let data: unknown;
    try { data = JSON.parse(inspected.value.metadata); } catch { return { installation: base, diagnostics: [diagnostic("INSTALL_METADATA_INVALID","Invalid installation metadata.")], accessible: true }; }
    if (!data || typeof data !== "object" || !("productCode" in data) || productByCode(data.productCode)?.id !== candidate.product.id) {
      return { installation: base, diagnostics: [diagnostic("INSTALL_PRODUCT_MISMATCH","Installation product metadata does not match the candidate.")], accessible: true };
    }
    const version = parseVersion("version" in data ? data.version : undefined,"versionSuffix" in data ? data.versionSuffix ?? "" : "");
    const identity = { rootIdentity: inspected.value.rootIdentity, launcherIdentity: inspected.value.launcherIdentity };
    const manualLauncher = candidate.manual ? this.io.normalizeLocalPath(candidate.manual.launcherPath) : null;
    // Do not use case-folded lexical equality to transfer authorization. Explicit
    // confirmations bind both paths AND the object identities shown in preview.
    const manualVerified = !!candidate.manual && manualLauncher === launcher &&
      candidate.manual.rootIdentity === identity.rootIdentity && candidate.manual.launcherIdentity === identity.launcherIdentity;
    const registeredVerified = candidate.systemRegistered && programRoots.some(root =>
      isWithin(root.path,candidate.root) && key(root.volumeDevice) === key(inspected.value.volumeDevice) && inspected.value.ancestors.includes(root.identity));
    if (candidate.manual && manualLauncher !== launcher) return { installation: { ...base, version, ...identity }, diagnostics: [diagnostic("INSTALL_CONFIRMATION_MISMATCH","Saved installation confirmation does not match the allowed launcher.")], accessible: true };
    if (candidate.manual && !manualVerified) diagnostics.push(diagnostic("INSTALL_RECONFIRM_REQUIRED","Installation object identity changed or has not been confirmed."));
    // An explicit manual binding that is stale cannot silently inherit registry trust.
    const validationStatus = candidate.manual ? manualVerified ? "verified" : "needsConfirmation" : registeredVerified ? "verified" : "needsConfirmation";
    return { installation: { ...base, version, launcherPath: launcher, ...identity, validationStatus }, diagnostics, accessible: true };
  }
}
