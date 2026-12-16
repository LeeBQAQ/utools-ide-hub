import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { buildMode, outputDirectory, checkOutputRoot, copies, expectedFiles, validateDist } from "./check-dist.mjs";

const mode = buildMode();
const out = outputDirectory(mode);
const expected = expectedFiles(mode);
// Remove only known regular generated files. Refuse unexpected content or linked
// output roots rather than recursively deleting unknown directories.
function removeKnownOutput(root) {
  checkOutputRoot(root);
  const names = fs.readdirSync(root);
  for (const name of names) {
    const stat = fs.lstatSync(path.join(root,name));
    assert(expected.includes(name) && stat.isFile() && !stat.isSymbolicLink(), "Unexpected output; inspect manually: " + name);
  }
  for (const name of names) fs.unlinkSync(path.join(root,name));
  fs.rmdirSync(root);
}
try {
  fs.lstatSync(out);
  removeKnownOutput(out);
} catch (error) {
  if (error?.code !== "ENOENT" || fs.existsSync(out)) throw error;
}
const stage = fs.mkdtempSync(".dist-build-");
try {
  const bundle = async (entry, name, platform, format, target) => {
    const result = await build({ entryPoints: [entry], outfile: path.join(stage,name), bundle: true, platform, format, target, sourcemap: false, legalComments: "inline", metafile: true, write: false, define: {__IDE_HUB_SETTINGS_WRITE__:String(mode!=="engineering"),__IDE_HUB_V05__:String(mode==="v05"||mode==="release"),__IDE_HUB_RELEASE__:String(mode==="release"),__IDE_HUB_DIAGNOSTICS__:String(mode!=="release")} });
    // Explicit CH04 runtime source/dependency allowlist. No unexpected Node,
    // network or dynamically loaded runtime dependencies are accepted.
    const allowedPreload = [
      "node_modules/saxes/saxes.js",
      "node_modules/xmlchars/xml/1.0/ed5.js",
      "node_modules/xmlchars/xml/1.1/ed2.js",
      "node_modules/xmlchars/xmlns/1.0/ed3.js",
      "src/application/discovery-ports.ts",
      "src/application/hub-ports.ts",
      "src/application/ide-hub.ts",
      "src/application/performance.ts",
      "src/domain/projects.ts",
      "src/domain/settings.ts",
      "src/host/utools/application-scan.ts",
      "src/host/utools/application.ts",
      "src/host/utools/preload.ts",
      "src/infrastructure/settings-store.ts",
      "src/infrastructure/project-cache.ts",
      "src/platform/windows/launcher.ts",
      "src/platform/windows/local-access.ts",
      "src/platform/windows/native-path.ts",
      "src/platform/windows/windows-query.ts",
      "src/providers/jetbrains/discovery.ts",
      "src/providers/jetbrains/history.ts",
      "src/providers/jetbrains/products.ts"
    ];
    assert.deepEqual(Object.keys(result.metafile.inputs).map(p => p.replaceAll("\\","/")).sort(), (platform==="node"?allowedPreload:[entry]).sort());
    const outputs = Object.values(result.metafile.outputs);
    assert.equal(outputs.length,1);
    const runtimeImports=outputs[0].imports;
    assert(runtimeImports.every(i=>i.external===true&&i.kind==="require-call"),"Unexpected runtime import type");
    assert.deepEqual([...new Set(runtimeImports.map(i=>i.path))].sort(),platform==="node"?["node:child_process","node:crypto","node:fs","node:path"]:[]);
    assert.equal(result.outputFiles.length,1);
    fs.writeFileSync(path.join(stage,name),result.outputFiles[0].contents,{flag:"wx"});
    console.log("Bundle input verified: "+entry+"; "+Object.keys(result.metafile.inputs).length+" inputs; runtime imports "+JSON.stringify([...new Set(runtimeImports.map(i=>i.path))]));
  };
  await bundle("src/host/utools/preload.ts","preload.js","node","cjs","node20");
  await bundle("src/ui/index.ts","ui.js","browser","iife","chrome132");
  for (const [name,source] of Object.entries(copies)) fs.copyFileSync(source,path.join(stage,name),fs.constants.COPYFILE_EXCL);
  validateDist(stage,mode);
  fs.renameSync(stage,out);
  console.log("Build complete and validated: "+out+"/plugin.json ("+(mode==="release"?mode:mode+", not for release")+")");
} finally {
  if (fs.existsSync(stage)) removeKnownOutput(stage);
}
