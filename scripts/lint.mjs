import fs from "node:fs";
import path from "node:path";
import { isBuiltin } from "node:module";
import ts from "typescript";

const root = fs.realpathSync("src");
const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
if (config.error) throw new Error("Cannot read tsconfig");
const options = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd()).options;
const failures = [];
let count = 0;
const layers = {
  domain: ["domain"],
  application: ["domain", "application"],
  providers: ["domain", "application", "providers"],
  platform: ["domain", "application", "platform"],
  infrastructure: ["domain", "application", "infrastructure"],
  host: ["domain", "application", "providers", "platform", "infrastructure", "host"],
  ui: ["ui"],
};
const prohibited = new Set(["eval", "Function", "require", "innerHTML", "outerHTML", "insertAdjacentHTML"]);
const nodeGlobals = new Set(["process", "Buffer", "module", "exports", "__dirname", "__filename", "global"]);
const coreGlobals = new Set(["utools", "window", "document", "navigator", "self", "globalThis", "localStorage", "sessionStorage", "fetch", "XMLHttpRequest", "WebSocket", "Worker", ...nodeGlobals]);
function localName(file) {
  const rel = path.relative(root, fs.realpathSync(file));
  if (path.isAbsolute(rel) || rel === ".." || rel.startsWith(".." + path.sep)) return null;
  return rel.split(path.sep).join("/");
}
function scan(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isSymbolicLink()) { failures.push(file + ": linked source is not allowed"); continue; }
    if (item.isDirectory()) scan(file);
    else if (item.name.endsWith(".ts")) inspect(file);
  }
}
function inspect(file) {
  count++;
  const name = localName(file);
  const layer = name?.split("/")[0];
  if (!layer || !Object.hasOwn(layers, layer)) { failures.push(file + ": unknown source layer"); return; }
  const core = layer === "domain" || layer === "application";
  const ui = layer === "ui";
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const report = (node, message) => failures.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}: ${message}`);
  function dependency(node, spec, typeOnly) {
    if (!spec.startsWith(".")) {
      const allowed = (layer === "providers" && spec === "saxes") ||
        (["platform", "infrastructure", "host"].includes(layer) && isBuiltin(spec)) ||
        (layer === "host" && spec === "electron");
      if (!allowed) report(node, "External dependency forbidden in " + layer + ": " + spec);
      return;
    }
    const resolved = ts.resolveModuleName(spec, path.resolve(file), options, ts.sys).resolvedModule;
    if (!resolved) { report(node, "Unresolved dependency: " + spec); return; }
    const target = localName(resolved.resolvedFileName);
    if (!target) { report(node, "Dependency outside src: " + spec); return; }
    if (ui && target === "host/utools/contracts.ts" && typeOnly) return;
    if (!layers[layer].includes(target.split("/")[0])) report(node, layer + " cannot depend on " + target);
  }
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      if (!ts.isStringLiteral(node.moduleSpecifier)) report(node, "Nonliteral module specifier");
      else {
        const typeOnly = ts.isImportDeclaration(node) ? node.importClause?.isTypeOnly === true : node.isTypeOnly;
        dependency(node, node.moduleSpecifier.text, typeOnly);
      }
    }
    if (ts.isImportTypeNode(node)) {
      if (ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) dependency(node, node.argument.literal.text, true);
      else report(node, "Nonliteral import type");
    }
    if (ts.isImportEqualsDeclaration(node) || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)) report(node, "Import-equals and dynamic imports are forbidden");
    if (ts.isIdentifier(node) && prohibited.has(node.text)) report(node, "Prohibited API: " + node.text);
    if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) && prohibited.has(node.argumentExpression.text)) report(node, "Prohibited computed API: " + node.argumentExpression.text);
    if (ts.isIdentifier(node) && ((core && coreGlobals.has(node.text)) || (ui && (nodeGlobals.has(node.text) || node.text === "globalThis" || node.text === "fetch" || node.text === "XMLHttpRequest" || node.text === "WebSocket")))) report(node, "Disallowed global in " + layer + ": " + node.text);
    if ((core || ui) && ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) && (core ? coreGlobals : nodeGlobals).has(node.argumentExpression.text)) report(node, "Disallowed computed global");
    ts.forEachChild(node, visit);
  }
  visit(source);
}
scan("src");
if (failures.length) { console.error(failures.join("\n")); process.exitCode = 1; }
else console.log(`Lint passed: ${count} TypeScript files; static layer and selected API guardrails (not a security proof).`);
