import { SaxesParser } from "saxes";
import type { HistorySource, RawProject, ScanDiagnostic } from "../../domain/models";
import type { HistoryReader, ReadResult } from "../../application/ports";
import { DISCOVERY_LIMITS, failure, diagnostic } from "../../application/discovery-ports";
import type { LocalFileAccess } from "../../application/discovery-ports";

type Entry = { key?: string; hidden: boolean; options: Map<string,string>; seen: Set<string>; invalid: boolean };
class XmlRejected extends Error {
  constructor(readonly code: string) { super(code); }
}
const at = (stack: readonly string[], ...parts: string[]): boolean => stack.length === parts.length && parts.every((v,i) => stack[i] === v);
const time = (value: string | undefined): number | null => {
  if (!value || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};
const isHidden = (value: string | undefined): boolean => value?.toLowerCase() === "true";

export function decodeHistory(xml: string, source: HistorySource, home: string, io: Pick<LocalFileAccess, "normalizeLocalPath">): ReadResult {
  // UTF-8 byte ceiling is enforced by the file adapter; this also bounds direct callers.
  if (xml.length > DISCOVERY_LIMITS.xmlBytes || new TextEncoder().encode(xml).byteLength > DISCOVERY_LIMITS.xmlBytes) return failure("XML_TOO_LARGE", "History XML exceeds the byte limit.");
  const projects: RawProject[] = [];
  const stack: string[] = [];
  let manager = false, inManager = false, inInfo = false, inMap = false;
  let sawInfo = false, sawMap = false, total = 0, malformed = 0, hidden = 0, unknownPaths = 0, missingTime = 0, missingOpen = 0;
  let entry: Entry | undefined;
  const parser = new SaxesParser({ xmlns: false });
  const closeEntry = (): void => {
    const row = entry;
    entry = undefined;
    if (!row) return;
    if (row.invalid || !row.key || !row.key.trim()) { malformed++; return; }
    if (row.hidden || isHidden(row.options.get("hidden")) || isHidden(row.options.get("isHidden"))) { hidden++; return; }
    const rawPath = row.key;
    let expanded = rawPath;
    if (/^\$USER_HOME\$(?:[\\/]|$)/.test(expanded)) expanded = home + expanded.slice("$USER_HOME$".length);
    // Unknown macros and non-file protocols are malformed records, not file paths.
    if (/\$[^$]+\$/.test(expanded) || /^[a-z][a-z0-9+.-]*:/i.test(expanded) && !/^[a-z]:[\\/]/i.test(expanded)) { malformed++; return; }
    const normalized = io.normalizeLocalPath(expanded);
    if (normalized === null) unknownPaths++;
    const openedAt = time(row.options.get("projectOpenTimestamp"));
    const activatedAt = time(row.options.get("activationTimestamp"));
    if (openedAt === null) missingOpen++;
    if (openedAt === null && activatedAt === null) missingTime++;
    const displayName = row.options.get("displayName")?.trim();
    projects.push({ rawPath, sourceId: source.id, openedAt, activatedAt,
      ...(displayName ? { displayName } : {}),
      ...(normalized === null ? { pathIssue: "UNSUPPORTED_LOCAL_PATH" } : { normalizedPath: normalized }) });
  };
  try {
    parser.on("doctype", () => { throw new XmlRejected("XML_DTD"); });
    parser.on("error", () => { throw new XmlRejected("XML_INVALID"); });
    parser.on("text", text => { if (text.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT"); });
    parser.on("cdata", text => { if (text.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT"); });
    parser.on("comment", text => { if (text.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT"); });
    parser.on("processinginstruction", value => { if (value.target.length + value.body.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT"); });
    parser.on("opentag", tag => {
      stack.push(tag.name);
      if (stack.length > DISCOVERY_LIMITS.xmlDepth) throw new XmlRejected("XML_DEPTH_LIMIT");
      const attrs = tag.attributes;
      if (tag.name.length > DISCOVERY_LIMITS.xmlText || Object.entries(attrs).some(([name,value]) => name.length > DISCOVERY_LIMITS.xmlText || value.length > DISCOVERY_LIMITS.xmlText)) throw new XmlRejected("XML_TEXT_LIMIT");
      if (at(stack, "application", "component") && attrs.name === "RecentProjectsManager") {
        if (manager) throw new XmlRejected("XML_STRUCTURE");
        manager = inManager = true;
      } else if (inManager && at(stack, "application", "component", "option") && attrs.name === "additionalInfo") {
        if (sawInfo) throw new XmlRejected("XML_STRUCTURE");
        sawInfo = inInfo = true;
      } else if (inInfo && at(stack, "application", "component", "option", "map")) {
        if (sawMap) throw new XmlRejected("XML_STRUCTURE");
        sawMap = inMap = true;
      } else if (inMap && at(stack, "application", "component", "option", "map", "entry")) {
        if (++total > DISCOVERY_LIMITS.entries) throw new XmlRejected("XML_ENTRY_LIMIT");
        entry = { ...(attrs.key === undefined ? {} : { key: attrs.key }), hidden: isHidden(attrs.hidden) || isHidden(attrs.isHidden), options: new Map(), seen: new Set(), invalid: false };
      } else if (entry && at(stack, "application", "component", "option", "map", "entry", "value", "RecentProjectMetaInfo")) {
        entry.hidden ||= isHidden(attrs.hidden) || isHidden(attrs.isHidden);
      } else if (entry && at(stack, "application", "component", "option", "map", "entry", "value", "RecentProjectMetaInfo", "option")) {
        if (attrs.name && ["projectOpenTimestamp","activationTimestamp","displayName","hidden","isHidden"].includes(attrs.name)) {
          if (entry.seen.has(attrs.name)) entry.invalid = true;
          entry.seen.add(attrs.name);
          if (attrs.value !== undefined) entry.options.set(attrs.name, attrs.value);
        }
      }
    });
    parser.on("closetag", () => {
      if (inMap && at(stack, "application", "component", "option", "map", "entry")) closeEntry();
      if (at(stack, "application", "component", "option", "map")) inMap = false;
      if (at(stack, "application", "component", "option")) inInfo = false;
      if (at(stack, "application", "component")) inManager = false;
      stack.pop();
    });
    parser.write(xml).close();
    if (!manager || (sawInfo && !sawMap)) throw new XmlRejected("XML_STRUCTURE");
  } catch (error) {
    return failure(error instanceof XmlRejected ? error.code : "XML_INVALID", "History XML rejected; other sources are unaffected.");
  }
  const diagnostics: ScanDiagnostic[] = [];
  for (const [code,message,count] of [
    ["HISTORY_BAD_ENTRY","Skipped malformed history entries.",malformed],
    ["HISTORY_HIDDEN","Skipped hidden history entries.",hidden],
    ["HISTORY_PATH_UNKNOWN","History paths require local-path validation.",unknownPaths],
    ["HISTORY_OPEN_TIME_UNKNOWN","Entries without a valid project open time.",missingOpen],
    ["HISTORY_TIME_UNKNOWN","Entries without a valid activity time.",missingTime],
  ] as const) if (count) diagnostics.push(diagnostic(code,message,count));
  return { ok: true, value: { projects, diagnostics } };
}
export class JetBrainsHistoryReader implements HistoryReader {
  constructor(private readonly io: LocalFileAccess, private readonly home: string) {}
  async read(source: HistorySource, signal: AbortSignal, byteLimit = DISCOVERY_LIMITS.xmlBytes): Promise<ReadResult> {
    if (signal.aborted) return failure("CANCELLED", "History read cancelled.");
    try {
      const text = await this.io.readUtf8(source.xmlPath, Math.min(byteLimit, DISCOVERY_LIMITS.xmlBytes), signal);
      if (!text.ok) return text;
      if (signal.aborted) return failure("CANCELLED", "History read cancelled.");
      const decoded = decodeHistory(text.value, source, this.home, this.io);
      return decoded.ok ? {ok:true,value:{...decoded.value,inputBytes:Math.min(byteLimit,new TextEncoder().encode(text.value).length+3)}} : decoded;
    } catch {
      return failure("HISTORY_READ_FAILED", "History source unavailable.");
    }
  }
}
