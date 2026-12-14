import type { IdeProduct, Version } from "../../domain/models";

export interface ProductDefinition extends IdeProduct {
  readonly codes: readonly string[];
  readonly installNames: readonly string[];
  readonly toolboxNames: readonly string[];
  readonly configFamily: "JetBrains" | "Google";
}
const product = (id: string, displayName: string, codes: string[], prefixes: string[], launcher: string, installNames: string[], toolboxNames: string[], configFamily: "JetBrains" | "Google" = "JetBrains"): ProductDefinition =>
  ({ id, displayName, codes, configDirectoryPrefixes: prefixes, launcherRelativePaths: [`bin/${launcher}64.exe`], installNames, toolboxNames, configFamily });
export const PRODUCTS: readonly ProductDefinition[] = [
  product("idea", "IntelliJ IDEA", ["IU", "IC"], ["IntelliJIdea", "IdeaIC"], "idea", ["IntelliJ IDEA", "IntelliJIdea"], ["IDEA-U", "IDEA-C", "IDEA", "intellij-idea-ultimate", "intellij-idea-community"]),
  product("pycharm", "PyCharm", ["PY", "PC"], ["PyCharm", "PyCharmCE"], "pycharm", ["PyCharm"], ["PyCharm-P", "PyCharm-C", "PY-U", "PY-C", "PyCharm", "pycharm-professional", "pycharm-community"]),
  product("clion", "CLion", ["CL"], ["CLion"], "clion", ["CLion"], ["CLion", "CL"]),
  product("goland", "GoLand", ["GO"], ["GoLand"], "goland", ["GoLand"], ["GoLand", "GO"]),
  product("webstorm", "WebStorm", ["WS"], ["WebStorm"], "webstorm", ["WebStorm"], ["WebStorm", "WS"]),
  product("phpstorm", "PhpStorm", ["PS"], ["PhpStorm"], "phpstorm", ["PhpStorm"], ["PhpStorm", "PS"]),
  product("rider", "Rider", ["RD"], ["Rider"], "rider", ["JetBrains Rider", "Rider"], ["Rider", "RD"]),
  product("datagrip", "DataGrip", ["DB"], ["DataGrip"], "datagrip", ["DataGrip"], ["DataGrip", "DB"]),
  product("rubymine", "RubyMine", ["RM"], ["RubyMine"], "rubymine", ["RubyMine"], ["RubyMine", "RM"]),
  product("android-studio", "Android Studio", ["AI"], ["AndroidStudio"], "studio", ["Android Studio", "AndroidStudio"], ["AndroidStudio"], "Google"),
];
export function productById(id: string): ProductDefinition | undefined { return PRODUCTS.find(p => p.id === id); }
export function productByCode(code: unknown): ProductDefinition | undefined {
  return typeof code === "string" ? PRODUCTS.find(p => p.codes.includes(code)) : undefined;
}
export function parseVersion(value: unknown, suffix: unknown = ""): Version {
  if (typeof value !== "string" || typeof suffix !== "string") return "unknown";
  const match = /^(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4})(?:\.(\d{1,4}))?)?(?:\s*[- ]?\s*(EAP|Preview|Canary|Beta|RC)(?:\s*\d+)?)?$/i.exec(value.trim());
  if (!match || (suffix.trim() && !/^(EAP|Preview|Canary|Beta|RC)(?:\s*\d+)?$/i.test(suffix.trim()))) return "unknown";
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3] ?? 0), ...(match[4] === undefined ? {} : { revision: Number(match[4]) }), channel: match[5] || suffix.trim() ? "eap" : "stable" };
}
export function configProduct(name: string, family: ProductDefinition["configFamily"]): { product: ProductDefinition; version: Version } | undefined {
  for (const p of PRODUCTS) {
    if (p.configFamily !== family) continue;
    for (const prefix of [...p.configDirectoryPrefixes].sort((a,b) => b.length-a.length)) {
      if (!name.toLowerCase().startsWith(prefix.toLowerCase())) continue;
      let tail = name.slice(prefix.length);
      const preview = /^Preview/i.test(tail);
      if (preview) tail = tail.slice(7);
      if (!/^\d+\.\d+/.test(tail)) continue;
      return { product: p, version: parseVersion(tail, preview ? "Preview" : "") };
    }
  }
  return undefined;
}
export function installProduct(name: string): ProductDefinition | undefined {
  const normalized = name.toLowerCase();
  return PRODUCTS.find(p => p.installNames.some(n => {
    const prefix = n.toLowerCase();
    return normalized === prefix || normalized.startsWith(prefix + " ") || normalized.startsWith(prefix + "-") || /^\d/.test(normalized.slice(prefix.length)) && normalized.startsWith(prefix);
  }));
}
export function toolboxProduct(name: string): ProductDefinition | undefined {
  return PRODUCTS.find(p => p.toolboxNames.some(n => n.toLowerCase() === name.toLowerCase())) ?? installProduct(name);
}
