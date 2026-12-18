// Runs a package's tests through the compiler's WebAssembly, as the page
// does, and prints the report that `cheby test` would.
//
//     node spike/test.mjs <wasm> <package dir> <cache dir> [filter]

import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { WASI } from "node:wasi";
import { hostImports } from "../web/src/host.mjs";
import { report } from "../web/src/testreport.mjs";

const [, , wasmPath, packageArg, cacheDir, filter = ""] = process.argv;
const work = mkdtempSync(join(tmpdir(), "cheby-spike-"));
cpSync(resolve(packageArg), work, { recursive: true });
const wasi = new WASI({ version: "preview1", preopens: { "/work": work, "/cache": cacheDir } });
let exports;
const instance = await WebAssembly.instantiate(await WebAssembly.compile(readFileSync(wasmPath)), {
  ...wasi.getImportObject(),
  cheby_host: hostImports(() => exports),
});
exports = instance.exports;
wasi.initialize(instance);
exports.cheby_init();
const { memory, cheby_alloc, cheby_free, cheby_call } = exports;
const call = (request) => {
  const bytes = new TextEncoder().encode(JSON.stringify(request));
  const ptr = cheby_alloc(bytes.length);
  new Uint8Array(memory.buffer, ptr, bytes.length).set(bytes);
  const at = cheby_call(ptr, bytes.length);
  cheby_free(ptr, bytes.length);
  const length = new DataView(memory.buffer).getUint32(at, true);
  return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, at + 4, length)));
};

const t = performance.now();
const built = call({ op: "test", root: "/work", cache: "/cache", filter });
console.error(`test op: ok=${built.ok} ${(performance.now() - t).toFixed(0)} ms`);
process.stdout.write(built.diagnostics ?? "");
if (!built.ok) process.exit(1);
let failures = [];
if (built.program !== null) {
  writeFileSync(join(work, "tests.mjs"), built.program);
  const { run } = await import(join(work, "tests.mjs"));
  let output = "";
  failures = await run({ stdout: (s) => (output += s), stderr: (s) => (output += s) });
  process.stdout.write(output);
}
const { text, failed } = report(built, failures);
process.stdout.write(text);
process.exitCode = failed > 0 ? 1 : 0;
