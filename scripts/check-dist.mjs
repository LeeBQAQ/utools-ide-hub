import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const baseFiles = ["THIRD_PARTY_NOTICES.md","LICENSE-saxes.txt","LICENSE-xmlchars.txt","index.html","logo.png","plugin.json","preload.js","ui.css","ui.js"];
const releaseFiles = [...baseFiles,"LICENSE"];
export const copies = Object.freeze({
  "plugin.json": "plugin.json",
  "index.html": "src/ui/index.html",
  "ui.css": "src/ui/ui.css",
  "logo.png": "assets/logo.png",
  "THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.md",
  "LICENSE": "LICENSE",
  "LICENSE-saxes.txt": "docs/third-party/saxes-6.0.0-LICENSE.txt",
  "LICENSE-xmlchars.txt": "docs/third-party/xmlchars-2.2.0-LICENSE.txt",
});
// The frozen V04 acceptance package is check-only. Current sources are allowed
// to move on; these recorded hashes are its historical validation rule.
const frozenV04 = Object.freeze({
  "LICENSE-saxes.txt": "db2d2bd81e3a00ba917a9274ead0d1c70daccb57256153b0a4500c4d24d76f79",
  "LICENSE-xmlchars.txt": "34c5712a97ed26788028028d90a760adabc83c0090953ca1aea1fa016e03b428",
  "THIRD_PARTY_NOTICES.md": "b38a80165e7e0ef4ada17b5540edf5c37d24337eb44b4914bb3b76d52d3e24f6",
  "index.html": "13c2d02f250095aa43b10c921a7a48ae87fe007bd139f1316d62907556cedabe",
  "logo.png": "4c33919df773cbe3c61bc197d96b07029f8089109a77af4d811d266396d4563e",
  "plugin.json": "64e68d4281b45977325f563713b41395ef2c53173665ad57c02a04cb2d361939",
  "preload.js": "c704e419eb2d378716601df7cb2bbe2253ee88fd950aae5960761ebe4abbc9e4",
  "ui.css": "c74bea597530e5d107df1713a718c366bb0a4b3c9ea5c890cac2e7ae1cceaec4",
  "ui.js": "675bd8bef1e139c82c9588288c9080527ad0d7f27296b371d98950410fe0c523",
});
export function checkOutputRoot(root) {
  const stat = fs.lstatSync(root);
  assert(stat.isDirectory() && !stat.isSymbolicLink(), "Output must be a regular directory");
  assert.equal(fs.realpathSync(root), path.join(fs.realpathSync("."), path.basename(root)), "Output must resolve to a direct project child");
}
export function buildMode(args = process.argv.slice(2)) {
  if (args.length === 0) return "engineering";
  if (args.length === 1 && args[0] === "--v05") return "v05";
  if (args.length === 1 && args[0] === "--release") return "release";
  throw new Error("Unsupported build mode; only default engineering, --v05 or --release are allowed");
}
export function checkMode(args = process.argv.slice(2)) {
  if (args.length === 1 && args[0] === "--v04") return "v04";
  return buildMode(args);
}
export function outputDirectory(mode) {
  assert(["engineering","v04","v05","release"].includes(mode),"Unknown build mode");
  return mode === "engineering" ? "dist" : "dist-"+mode;
}
export function expectedFiles(mode) {
  outputDirectory(mode);
  return [...(mode === "v04" ? baseFiles : releaseFiles)].sort();
}
function hashFile(file) {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}
export function validateDist(root = "dist", mode = "engineering") {
  const expected = expectedFiles(mode);
  checkOutputRoot(root);
  assert.deepEqual(fs.readdirSync(root).sort(), expected, "unexpected/missing dist files");
  for (const name of expected) {
    const file = path.join(root,name);
    const stat = fs.lstatSync(file);
    assert(stat.isFile() && !stat.isSymbolicLink(), `Not a regular file: ${name}`);
    if (mode === "v04") assert.equal(hashFile(file), frozenV04[name], `Frozen V04 artifact changed: ${name}`);
    else if (copies[name]) assert(fs.readFileSync(file).equals(fs.readFileSync(copies[name])), `Source mismatch: ${name}`);
  }
  const config = JSON.parse(fs.readFileSync(path.join(root,"plugin.json"),"utf8"));
  assert.equal(config.main,"index.html");
  assert.equal(config.logo,"logo.png");
  assert.equal(config.preload,"preload.js");
  assert.deepEqual(config.features.map(f => f.code),["openProjects","manageSources"]);
  for (const f of config.features) {
    assert.equal(f.platform,"win32");
    assert(typeof f.description === "string" && f.description.length > 0);
    assert(Array.isArray(f.cmds) && f.cmds.length >= 1 && f.cmds.length <= 5);
    assert(f.cmds.every(cmd => typeof cmd === "string" && cmd.trim().length > 0));
  }
  const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
  // Deliberately restrict the current small HTML template, not a general HTML parser.
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
  const csp = meta.filter(tag => /http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(tag));
  assert.deepEqual(csp, [`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'">`]);
  assert.deepEqual([...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi)].map(m => m[0]), ['<script defer src="ui.js"></script>']);
  assert.deepEqual([...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]), ['<link rel="stylesheet" href="ui.css">']);
  assert(!/\s(?:on[a-z]+|srcdoc)\s*=|<\s*(?:iframe|object|embed|base|form)\b/i.test(html), "Unexpected active HTML");
  const logo = fs.readFileSync(path.join(root,"logo.png"));
  assert.equal(logo.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  assert.equal(logo.toString("ascii",12,16),"IHDR");
  assert.equal(logo.readUInt32BE(16),256);
  assert.equal(logo.readUInt32BE(20),256);
  for (const file of ["preload.js","ui.js"]) execFileSync(process.execPath,["--check",path.join(root,file)],{stdio:"inherit"});
  const pre = fs.readFileSync(path.join(root,"preload.js"),"utf8");
  const markers = mode === "v04"
    ? ["ideHub","getPluginLocalDataPath","onPluginEnter","onPluginOut","previewCandidate","updateSettings","launch","LAUNCH_REVIEW_REQUIRED"]
    : ["ideHub","getPluginLocalDataPath","onPluginEnter","onPluginOut","previewCandidate","updateSettings","prepareLaunch","launchPrepared","cancelPreparedLaunch","LAUNCH_REVIEW_REQUIRED"];
  for (const name of markers) assert(pre.includes(name),"Missing bridge marker: "+name);
  assert(!/writeMarker|readMarker|ideHubSmoke/.test(pre),"Legacy smoke bridge must not ship");
  if (mode === "v04") assert(!/prepareLaunch|launchPrepared|cancelPreparedLaunch/.test(pre),"Frozen V04 bridge changed");
  const gate = (text, name, value) => {
    const matches = [...text.matchAll(new RegExp("\\b(?:var|let|const)\\s+"+name+"\\s*=\\s*([^;\\r\\n]+);","g"))];
    assert.equal(matches.length,1,"Missing or duplicate gate declaration: "+name);
    assert.equal(matches[0][1].trim(),String(value),"Unexpected gate: "+name);
  };
  const ui = fs.readFileSync(path.join(root,"ui.js"),"utf8");
  if (mode === "v04") {
    gate(pre,"LAUNCH_ENABLED",false);
    gate(pre,"SETTINGS_WRITE_ENABLED",true);
  } else {
    gate(pre,"SETTINGS_WRITE_ENABLED",mode!=="engineering");
    gate(pre,"LAUNCH_ENABLED",mode==="v05"||mode==="release");
    gate(pre,"RELEASE_ENABLED",mode==="release");
    gate(pre,"DIAGNOSTICS_ENABLED",mode!=="release");
    gate(ui,"UI_PERF_ENABLED",mode!=="release");
  }
  const imports=[...pre.matchAll(/\brequire\s*\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]);
  assert.deepEqual([...new Set(imports)].sort(),mode==="v04"?["node:child_process","node:crypto","node:path"]:["node:child_process","node:crypto","node:fs","node:path"]);
  assert(!/\brequire\s*\(|\bnode:(?:child_process|path|crypto|fs)\b/.test(ui),"Renderer must not load Node modules");
  console.log("Artifact check passed: "+expected.length+" regular files, exact copied runtime licenses/resources, manifest, CSP, PNG, JS syntax, bridge markers and "+mode+" gates; not a security proof.");
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {const mode=checkMode();validateDist(outputDirectory(mode),mode);}
