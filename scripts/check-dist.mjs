import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const expected = Object.freeze(["THIRD_PARTY_NOTICES.md","LICENSE-saxes.txt","LICENSE-xmlchars.txt","index.html","logo.png","plugin.json","preload.js","ui.css","ui.js"].sort());
export const copies = Object.freeze({
  "plugin.json": "plugin.json",
  "index.html": "src/ui/index.html",
  "ui.css": "src/ui/ui.css",
  "logo.png": "assets/logo.png",
  "THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.md",
  "LICENSE-saxes.txt": "docs/third-party/saxes-6.0.0-LICENSE.txt",
  "LICENSE-xmlchars.txt": "docs/third-party/xmlchars-2.2.0-LICENSE.txt",
});
export function checkOutputRoot(root) {
  const stat = fs.lstatSync(root);
  assert(stat.isDirectory() && !stat.isSymbolicLink(), "Output must be a regular directory");
  assert.equal(fs.realpathSync(root), path.join(fs.realpathSync("."), path.basename(root)), "Output must resolve to a direct project child");
}
export function validateDist(root = "dist") {
  checkOutputRoot(root);
  assert.deepEqual(fs.readdirSync(root).sort(), expected, "unexpected/missing dist files");
  for (const name of expected) {
    const file = path.join(root,name);
    const stat = fs.lstatSync(file);
    assert(stat.isFile() && !stat.isSymbolicLink(), `Not a regular file: ${name}`);
    if (copies[name]) assert(fs.readFileSync(file).equals(fs.readFileSync(copies[name])), `Source mismatch: ${name}`);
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
  for (const name of ["ideHub","getPluginLocalDataPath","onPluginEnter","onPluginOut","previewCandidate","updateSettings","launch","LAUNCH_REVIEW_REQUIRED"]) assert(pre.includes(name),"Missing bridge marker: "+name);
  assert(!/writeMarker|readMarker|ideHubSmoke/.test(pre),"Legacy smoke bridge must not ship");
  assert(/LAUNCH_ENABLED\s*=\s*false\b/.test(pre),"Engineering launch gate must remain disabled");
  assert(/SETTINGS_WRITE_ENABLED\s*=\s*false\b/.test(pre),"Engineering settings-write gate must remain disabled");
  const imports=[...pre.matchAll(/\brequire\s*\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]);
  assert.deepEqual([...new Set(imports)].sort(),["node:child_process","node:crypto","node:path"]);
  const ui=fs.readFileSync(path.join(root,"ui.js"),"utf8");
  assert(!/\brequire\s*\(|\bnode:child_process\b|\bnode:path\b|\bnode:crypto\b/.test(ui),"Renderer must not load Node modules");
  console.log("Artifact check passed: nine regular files, exact copied runtime licenses/resources, manifest, CSP, PNG, JS syntax, bridge markers and engineering launch gate; not a security proof.");
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) validateDist();
