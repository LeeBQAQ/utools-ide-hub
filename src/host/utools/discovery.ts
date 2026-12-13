import type { SettingsV1 } from "../../domain/models";
import type { SourceReadOutcome, SourceDiscoveryResult } from "../../application/discovery-ports";
import { diagnostic, failure, mapBounded } from "../../application/discovery-ports";
import { WindowsDiscoveryIO } from "../../platform/windows/local-access";
import { JetBrainsDiscovery } from "../../providers/jetbrains/discovery";
import { JetBrainsHistoryReader } from "../../providers/jetbrains/history";

// Share physical I/O slots even if callers overlap scans. CH03 owns generation
// invalidation and application snapshots, not the safety of this queue.
const io = new WindowsDiscoveryIO();
/** CH02 composition only, not exposed by preload. */
export async function scanJetBrains(settings: SettingsV1, signal: AbortSignal, onSource?: (outcome: SourceReadOutcome) => void) {
  const roots = await io.roots(signal);
  const discovery = new JetBrainsDiscovery(io,settings,roots);
  const reader = new JetBrainsHistoryReader(io,roots.ok ? roots.value.home : "");
  const installationsTask = discovery.discover(signal).catch(() => failure("INSTALL_DISCOVERY_FAILED","Installation discovery failed."));
  const sourceTask = async () => {
    const enumerated = await discovery.discoverSources(signal);
    let callbackFailures = 0;
    const candidates = enumerated.sources.filter(source => source.enabled);
    const rawOutcomes = await mapBounded(candidates,signal,async source => ({
      source, result: await reader.read(source,signal),
    }),outcome => {
      // Missing automatic files are normal absences, not known sources.
      if (outcome.source.origin === "auto" && !outcome.result.ok && outcome.result.error.code === "PATH_MISSING") return;
      try { onSource?.(outcome); } catch { callbackFailures++; }
    });
    const outcomes = rawOutcomes.filter(o => o.source.origin !== "auto" || o.result.ok || o.result.error.code !== "PATH_MISSING");
    const sources = [...enumerated.sources.filter(s => !s.enabled),...outcomes.map(o => o.source)];
    const diagnostics = [...enumerated.diagnostics];
    for (const outcome of outcomes) if (!outcome.result.ok) diagnostics.push({ ...diagnostic(outcome.result.error.code,"History source unavailable."),sourceId:outcome.source.id });
    if (callbackFailures) diagnostics.push(diagnostic("SOURCE_CALLBACK_FAILED","Source consumer rejected a completion callback.",callbackFailures));
    const healthy = outcomes.some(o => o.result.ok);
    const failures = outcomes.some(o => !o.result.ok);
    const status = signal.aborted ? "cancelled" : enumerated.status === "failed" && !healthy ? "failed" :
      failures && !healthy ? "failed" : failures || callbackFailures || enumerated.status !== "complete" ? "partial" : "complete";
    const sourceDiscovery: SourceDiscoveryResult = { sources, diagnostics, complete: status === "complete", status };
    return { sourceDiscovery, outcomes };
  };
  const [sourceResult, installations] = await Promise.all([
    sourceTask().catch(() => ({sourceDiscovery: {sources: [],diagnostics: [diagnostic("SOURCE_DISCOVERY_FAILED","History discovery failed.")],complete: false,status: signal.aborted ? "cancelled" as const : "failed" as const},outcomes: [] as SourceReadOutcome[]})),
    installationsTask,
  ]);
  return { ...sourceResult, installations, cancelled: signal.aborted };
}
