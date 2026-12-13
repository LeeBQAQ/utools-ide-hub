import type { Availability, HistorySource, IdeInstallation, ProjectItem, RawProject, Result, ScanDiagnostic } from "../domain/models";

export type ReadResult = Result<{ readonly projects: readonly RawProject[]; readonly diagnostics: readonly ScanDiagnostic[]; readonly inputBytes?: number }>;
/** A successful Result is transport success only. Consumers must inspect status; only complete proves a healthy empty scan. */
export type DiscoveryResult = Result<{ readonly installations: readonly IdeInstallation[]; readonly diagnostics: readonly ScanDiagnostic[]; readonly status: "complete" | "partial" | "failed" | "cancelled"; readonly successfulInputs: number; readonly failedInputs: number }>;
export type LaunchResult = Result<{ readonly accepted: true }>;
export interface HistoryReader {
  read(source: HistorySource, signal: AbortSignal): Promise<ReadResult>;
}
export interface InstallationDiscovery {
  discover(signal: AbortSignal): Promise<DiscoveryResult>;
}
export type { AuthorizedLauncher as ProjectLauncher, HubSettingsStore as SettingsStore } from "./hub-ports";
export interface FileProbe {
  probeLocal(path: string, signal: AbortSignal): Promise<{ availability: Availability; reason?: string; identity?:string }>;
}
export interface ScanProgress {
  readonly status: "idle" | "scanning" | "completed" | "failed";
  readonly succeeded: number;
  readonly failed: number;
  readonly pending: number;
}
export interface SearchSnapshot {
  readonly generation: number;
  readonly stale: boolean;
  readonly projects: readonly ProjectItem[];
  readonly progress: ScanProgress;
}
