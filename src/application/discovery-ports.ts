import type { Availability, HistorySource, Result, ScanDiagnostic } from "../domain/models";
import type { ReadResult } from "./ports";

export type PathKind = "file" | "directory";
export type PathCheck = { readonly availability: "exists"; readonly path: string; readonly kind: PathKind; readonly identity: string; readonly ancestors: readonly string[]; readonly volumeDevice: string } |
  { readonly availability: Exclude<Availability, "exists">; readonly reason: string };
export interface LocalFileAccess {
  normalizeLocalPath(value: string): string | null;
  check(value: string, kind: PathKind, signal: AbortSignal): Promise<PathCheck>;
  listDirectories(value: string, limit: number, signal: AbortSignal): Promise<Result<{ readonly names: readonly string[]; readonly truncated: boolean; readonly visited: number }>>;
  readUtf8(value: string, maxBytes: number, signal: AbortSignal): Promise<Result<string>>;
}
export interface InstallationRegistration {
  readonly scope: "hklm" | "hkcu";
  readonly displayName: string;
  readonly installRoot: string;
}
export interface DiscoveryRoots {
  readonly home: string;
  readonly roaming: string;
  readonly local: string;
  readonly programFiles: readonly string[];
}
export interface InstallationInspection { readonly metadata: string; readonly rootIdentity: string; readonly ancestors: readonly string[]; readonly launcherIdentity: string; readonly volumeDevice: string }
export interface WindowsDiscoveryAccess extends LocalFileAccess {
  /** Direct config-root listing for known JetBrains/Google configuration directories. */
  listConfigDirectories(value:string,limit:number,signal:AbortSignal):Promise<Result<{ readonly names: readonly string[]; readonly truncated: boolean; readonly visited:number }>>;
  /** Optional fixed-root enumeration sharing a single name-visit budget in order. */
  listDirectoriesGroup?(values:readonly string[],limit:number,signal:AbortSignal):Promise<readonly Result<{readonly names:readonly string[];readonly truncated:boolean;readonly visited:number}>[]>;
  inspectInstallation(root: string, launcher: string, signal: AbortSignal): Promise<Result<InstallationInspection>>;
  roots(signal: AbortSignal): Promise<Result<DiscoveryRoots>>;
  registrations(signal: AbortSignal): Promise<Result<{ readonly entries: readonly InstallationRegistration[]; readonly truncated: boolean; readonly incomplete: boolean; readonly successfulViews: number; readonly failedViews: number }>>;
}
export interface SourceDiscoveryResult {
  readonly sources: readonly HistorySource[];
  readonly diagnostics: readonly ScanDiagnostic[];
  readonly complete: boolean;
  readonly status: "complete" | "partial" | "failed" | "cancelled";
}
/** Discovers candidate locations, not file availability; consumer must read via the safe reader. */
export interface HistorySourceDiscovery {
  discoverSources(signal: AbortSignal): Promise<SourceDiscoveryResult>;
}
export interface SourceReadOutcome {
  readonly source: HistorySource;
  readonly result: ReadResult;
}
export const DISCOVERY_LIMITS = Object.freeze({
  xmlBytes: 8 * 1024 * 1024,
  metadataBytes: 2 * 1024 * 1024,
  entries: 10_000,
  xmlDepth: 64,
  xmlText: 64 * 1024,
  candidates: 200,
  concurrency: 4,
});
export function failure(code: string, message: string): { ok: false; error: { code: string; message: string } } {
  return { ok: false, error: { code, message } };
}
export function diagnostic(code: string, message: string, count?: number): ScanDiagnostic {
  return { code, severity: "warning", sanitizedMessage: message, ...(count === undefined ? {} : { count }) };
}
/** Bounded workers. A slot remains held until the operation actually settles. */
export async function mapBounded<T, R>(items: readonly T[], signal: AbortSignal, fn: (item: T) => Promise<R>, onResult?: (result: R) => void): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  async function worker(): Promise<void> {
    while (!signal.aborted && next < items.length) {
      const index = next++;
      const item = items[index]!;
      const result = await fn(item);
      if (signal.aborted) return;
      results[index] = result;
      onResult?.(result);
    }
  }
  const settled = await Promise.allSettled(Array.from({ length: Math.min(DISCOVERY_LIMITS.concurrency, items.length) }, () => worker()));
  const rejected = settled.find(item => item.status === "rejected");
  if (rejected?.status === "rejected") throw rejected.reason;
  return results.filter(() => true); // Abort can leave sparse completion slots.
}
