/** Domain contracts; no platform or host dependencies. */
export type ProductId = string;
export type Version = { readonly major: number; readonly minor: number; readonly patch: number; readonly revision?: number; readonly channel: "stable" | "eap" } | "unknown";
export type Availability = "exists" | "missing" | "unknown";
export interface IdeProduct {
  readonly id: ProductId;
  readonly displayName: string;
  readonly configDirectoryPrefixes: readonly string[];
  readonly launcherRelativePaths: readonly string[];
}
export interface IdeInstallation {
  readonly id: string;
  readonly productId: ProductId;
  readonly version: Version;
  readonly installRoot: string;
  readonly launcherPath: string;
  readonly discoverySource: "hklm" | "hkcu" | "toolbox" | "standard" | "manual";
  readonly validationStatus: "verified" | "needsConfirmation" | "invalid";
  /** Object identities from the same read-only installation inspection; revalidate at launch. */
  readonly rootIdentity?: string;
  readonly launcherIdentity?: string;
}
export interface HistorySource {
  readonly id: string;
  readonly productId: ProductId;
  readonly version: Version;
  readonly xmlPath: string;
  readonly origin: "auto" | "manual";
  readonly enabled: boolean;
  readonly preferredInstallationId?: string;
}
export interface RawProject {
  readonly rawPath: string;
  /** Lexical candidate only; never proof of a local/accessible directory. */
  readonly normalizedPath?: string;
  readonly pathIssue?: string;
  readonly displayName?: string;
  readonly openedAt?: number | null;
  readonly activatedAt?: number | null;
  readonly sourceId: string;
}
export interface ProjectItem {
  readonly id: string;
  readonly canonicalPath: string;
  readonly displayPath: string;
  readonly displayName: string;
  readonly productId: ProductId;
  readonly lastActivityAt: number | null;
  readonly sourceIds: readonly string[];
  readonly pathVariants?: readonly string[];
  /** Current scan evidence only, never an authorization token. */
  readonly projectIdentity?: string;
  readonly installationIds: readonly string[];
  readonly defaultInstallationId?: string;
  readonly installationChoice?: "none" | "source" | "product" | "version" | "choose" | "conflict";
  readonly unavailablePreferenceIds?: readonly string[];
  readonly availability: Availability;
  readonly availabilityReason?: string;
}
export interface ScanDiagnostic {
  readonly code: string;
  readonly severity: "info" | "warning" | "error";
  readonly sourceId?: string;
  readonly count?: number;
  readonly sanitizedMessage: string;
}
export interface ManualInstallation {
  readonly productId: ProductId;
  readonly installRoot: string;
  readonly launcherPath: string;
  /** Missing or changed identities require explicit reconfirmation. */
  readonly rootIdentity?: string;
  readonly launcherIdentity?: string;
}
export interface SettingsV1 {
  readonly schemaVersion: 1;
  readonly manualSources: readonly HistorySource[];
  readonly manualInstallations: readonly ManualInstallation[];
  readonly disabledSourceIds: readonly string[];
  readonly preferencesByProduct: Readonly<Record<ProductId, string>>;
  readonly hideMissing: boolean;
}
export type Result<T, Code extends string = string> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: { readonly code: Code; readonly message: string } };
