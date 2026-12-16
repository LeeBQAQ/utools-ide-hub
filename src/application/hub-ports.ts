import type { HistorySource, IdeInstallation, ManualInstallation, ProjectItem, Result, ScanDiagnostic, SettingsV1 } from "../domain/models";
import type { DiscoveryResult, LaunchResult, ReadResult } from "./ports";
import type { SourceDiscoveryResult } from "./discovery-ports";
export interface SourceReport {
  readonly source: HistorySource;
  readonly status: "pending" | "succeeded" | "failed" | "disabled" | "absent";
  readonly records: number;
  readonly diagnostics: readonly ScanDiagnostic[];
  readonly scannedAt?: number;
}
export interface ScanObserver {
  enumerated(result: SourceDiscoveryResult): void;
  source(source: HistorySource, result: ReadResult): void;
  installations(result: DiscoveryResult): void;
}
export interface HubScanResult {
  readonly sources: SourceDiscoveryResult;
  readonly installations: DiscoveryResult;
  readonly cancelled: boolean;
}
/** Required explicit integration policy; not a silently selected new product limit. */
export interface ScanBudget { readonly maxReadBytes:number; readonly maxRecords:number }
export interface LaunchProjectEvidence {readonly project:ProjectItem;readonly installations:readonly IdeInstallation[]}
export interface PreparedLaunchView extends LaunchProjectEvidence {readonly token:number}
export interface HubScanner {
  scan(settings: SettingsV1, signal: AbortSignal, observer: ScanObserver): Promise<HubScanResult>;
  resolveLaunch?(settings:SettingsV1,selection:ProjectItem,signal:AbortSignal,allCandidates?:boolean):Promise<Result<LaunchProjectEvidence>>;
}
export type SettingsLoad = { readonly settings: SettingsV1; readonly writable: boolean; readonly resettable:boolean; readonly diagnostic?: ScanDiagnostic };
/** Cache is an untrusted display projection, not an authorization store. */
export interface CachedProjects {readonly settingsKey:string;readonly projects:readonly ProjectItem[]}
export interface ProjectCache {
  settingsKey(settings:SettingsV1):string;
  read():Promise<CachedProjects|undefined>;
  write(settings:SettingsV1,projects:readonly ProjectItem[],signal:AbortSignal):Promise<void>;
}
export interface HubSettingsStore {
  load(): Promise<SettingsLoad>;
  save(next: SettingsV1, signal: AbortSignal): Promise<Result<true>>;
  reset(confirmed: boolean, signal: AbortSignal): Promise<Result<true>>;
}
/** Port is bound to the plugin-local directory at construction. No filename input. */
export interface SettingsFile {
  read(): Promise<Result<string | null>>;
  /** Session cancellation applies until physical helper start; after start report the actual outcome. */
  replace(expected: string | null, content: string, signal: AbortSignal): Promise<Result<true>>;
}
export interface LaunchAuthorization {
  readonly installation: IdeInstallation;
  readonly project: ProjectItem;
  readonly settings: SettingsV1;
  readonly signal: AbortSignal;
  /** Must be called synchronously at final execution, after every async revalidation. */
  readonly stillCurrent: () => boolean;
}
export interface AuthorizedLauncher {
  launch(request: LaunchAuthorization): Promise<LaunchResult>;
  /** Release a pending handoff token on host session out/suspend. */
  resetPending?():void;
}
export interface InstallationPreview {
  inspect(productId: string, root: string, signal: AbortSignal): Promise<Result<IdeInstallation>>;
}
export function manualBinding(i:IdeInstallation): ManualInstallation | undefined {
  if(i.validationStatus==="invalid"||!i.rootIdentity||!i.launcherIdentity)return undefined;
  return {productId:i.productId,installRoot:i.installRoot,launcherPath:i.launcherPath,rootIdentity:i.rootIdentity,launcherIdentity:i.launcherIdentity};
}
