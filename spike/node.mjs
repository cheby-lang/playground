// The playground spike in Node: loads the compiler's WebAssembly through
// node:wasi, checks and builds a package, and runs the program it builds.
//
//     node playground/spike/node.mjs <wasm> <package dir> <cache dir> [runs]
//
// It prints the time of each call and the program's output, and compares the
// output with the package's expected.stdout when there is one.

import { readFileSync, writeFileSync, existsSync, mkdtempSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { WASI } from "node:wasi";
import { hostImports } from "../web/src/host.mjs";

const [, , wasmPath, packageArg, cacheDir, runs = "2"] = process.argv;
const packageDir = resolve(packageArg);
const work = mkdtempSync(join(tmpdir(), "cheby-spike-"));
cpSync(packageDir, work, { recursive: true });

const started = performance.now();
const wasi = new WASI({
  version: "preview1",
  preopens: { "/work": work, "/cache": cacheDir },
  env: {
    ...(process.env.CHEBY_CACHE_LOG ? { CHEBY_CACHE_LOG: "/work/cache.log" } : {}),
    ...(process.env.SPIKE_DEBUG ? { SPIKE_DEBUG: "1" } : {}),
  },
});
const module = await WebAssembly.compile(readFileSync(wasmPath));
const compiled = performance.now();
let exports;
const instance = await WebAssembly.instantiate(module, {
  ...wasi.getImportObject(),
  cheby_host: hostImports(() => exports),
});
exports = instance.exports;
wasi.initialize(instance);
exports.cheby_init();
const { memory, cheby_alloc, cheby_free, cheby_call } = instance.exports;
const ms = (t) => t.toFixed(0);
console.log(
  "compile " +
    ms(compiled - started) +
    " ms, instantiate " +
    ms(performance.now() - compiled) +
    " ms",
);

const call = (request) => {
  const bytes = new TextEncoder().encode(JSON.stringify(request));
  const ptr = cheby_alloc(bytes.length);
  new Uint8Array(memory.buffer, ptr, bytes.length).set(bytes);
  const at = cheby_call(ptr, bytes.length);
  cheby_free(ptr, bytes.length);
  const length = new DataView(memory.buffer).getUint32(at, true);
  return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, at + 4, length)));
};

let program = null;
for (let i = 0; i < Number(runs); i++) {
  for (const op of ["check", "build"]) {
    const t = performance.now();
    const out = call({
      op,
      root: "/work",
      cache: "/cache",
      release: Boolean(process.env.SPIKE_RELEASE),
    });
    const wall = performance.now() - t;
    console.log(
      "run " +
        i +
        " " +
        op +
        ": ok=" +
        out.ok +
        " " +
        ms(wall) +
        " ms" +
        (out.error ? " error " + out.error : ""),
    );
    if (!out.ok) process.stdout.write(out.diagnostics ?? "");
    if (op === "build" && out.ok) program = out.program;
  }
}
console.log("memory " + ms(memory.buffer.byteLength / 1048576) + " MiB");
const saveLog = () => {
  if (process.env.CHEBY_CACHE_LOG && existsSync(join(work, "cache.log"))) {
    writeFileSync(process.env.CHEBY_CACHE_LOG, readFileSync(join(work, "cache.log")));
  }
};
saveLog();
if (program === null) process.exit(1);
writeFileSync(join(work, "program.mjs"), program);
console.log("program " + ms(program.length / 1024) + " KiB");

// Programs read their files relative to the package, as the conformance
// harness runs them.
process.chdir(work);
const { run } = await import(join(work, "program.mjs"));
let stdout = "";
let stderr = "";
const at = (name) => join(packageDir, name);
const status = await run({
  stdout: (text) => (stdout += text),
  stderr: (text) => (stderr += text),
  stdin: existsSync(at("stdin")) ? readFileSync(at("stdin")) : "",
  args: existsSync(at("args")) ? readFileSync(at("args"), "utf8").split("\n").filter(Boolean) : [],
});
const same = existsSync(at("expected.stdout"))
  ? readFileSync(at("expected.stdout"), "utf8") === stdout
  : null;
console.log("status " + status + ", stdout " + stdout.length + " chars, matches golden: " + same);
if (same === false || process.env.SHOW) process.stdout.write(stdout + stderr);
