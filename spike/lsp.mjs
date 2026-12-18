// The playground's language server in Node: loads the compiler's
// WebAssembly through node:wasi, opens a package's src/main.cheby, and
// prints what the server sends for a few requests, with their times.
//
//     node playground/spike/lsp.mjs <wasm> <package dir> <cache dir>

import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { WASI } from "node:wasi";
import { hostImports } from "../web/src/host.mjs";

const [, , wasmPath, packageArg, cacheDir] = process.argv;
const work = mkdtempSync(join(tmpdir(), "cheby-lsp-"));
cpSync(resolve(packageArg), work, { recursive: true });
const wasi = new WASI({
  version: "preview1",
  preopens: {
    "/work": work,
    "/cache": cacheDir,
    "/tmp": mkdtempSync(join(tmpdir(), "cheby-lsp-tmp-")),
  },
  env: { CHEBY_CACHE: "/cache" },
});
const module = await WebAssembly.compile(readFileSync(wasmPath));
let exports;
const instance = await WebAssembly.instantiate(module, {
  ...wasi.getImportObject(),
  cheby_host: hostImports(() => exports),
});
exports = instance.exports;
wasi.initialize(instance);
exports.cheby_init();
const { memory, cheby_alloc, cheby_free, cheby_call } = instance.exports;
const call = (request) => {
  const bytes = new TextEncoder().encode(JSON.stringify(request));
  const ptr = cheby_alloc(bytes.length);
  new Uint8Array(memory.buffer, ptr, bytes.length).set(bytes);
  const at = cheby_call(ptr, bytes.length);
  cheby_free(ptr, bytes.length);
  const length = new DataView(memory.buffer).getUint32(at, true);
  return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, at + 4, length)));
};

const uri = "file:///work/src/main.cheby";
const text = readFileSync(join(work, "src/main.cheby"), "utf8");
let id = 0;
const request = (method, params) => ({ jsonrpc: "2.0", id: ++id, method, params });
const notify = (method, params) => ({ jsonrpc: "2.0", method, params });
const short = (value) => {
  const s = JSON.stringify(value);
  return s.length > 300 ? s.slice(0, 300) + "…" : s;
};

/** Sends messages, then turns the server until it has nothing due. */
async function exchange(label, messages, until = () => true) {
  const started = performance.now();
  let all = [];
  let out = call({ op: "lsp", messages });
  for (;;) {
    if (out.error) throw new Error(out.error);
    all = all.concat(out.sent);
    if (process.env.SPIKE_DEBUG)
      console.log(
        "  [turn] sent " + out.sent.length + ", wake " + out.wake + ", ended " + out.ended,
      );
    if (until(all) || out.wake === null || out.ended !== null) break;
    await new Promise((r) => setTimeout(r, Math.max(1, Math.ceil(out.wake))));
    out = call({ op: "lsp", messages: [] });
  }
  console.log(label + " " + (performance.now() - started).toFixed(0) + " ms");
  for (const m of all) {
    if (m.method === "window/logMessage" || m.method === "$/progress") continue;
    console.log(
      "  " + (m.method ?? "response " + m.id) + " " + short(m.params ?? m.result ?? m.error),
    );
  }
  return all;
}

const diagnosed = (all) => all.some((m) => m.method === "textDocument/publishDiagnostics");
await exchange("initialize", [
  request("initialize", {
    processId: null,
    rootUri: "file:///work",
    capabilities: { textDocument: { hover: { contentFormat: ["markdown"] } } },
  }),
]);
await exchange(
  "open",
  [
    notify("initialized", {}),
    notify("textDocument/didOpen", {
      textDocument: { uri, languageId: "cheby", version: 1, text },
    }),
  ],
  diagnosed,
);
const lines = text.split("\n");
const line = lines.findIndex((l) => l.includes("io::println"));
const character = lines[line].indexOf("println");
await exchange(
  "hover",
  [request("textDocument/hover", { textDocument: { uri }, position: { line, character } })],
  (all) => all.some((m) => m.id === id),
);
await exchange(
  "completion",
  [
    request("textDocument/completion", {
      textDocument: { uri },
      position: { line, character: character + 2 },
    }),
  ],
  (all) => all.some((m) => m.id === id),
);
const broken = text.replace("io::println", "io::printn");
await exchange(
  "change",
  [
    notify("textDocument/didChange", {
      textDocument: { uri, version: 2 },
      contentChanges: [{ text: broken }],
    }),
  ],
  diagnosed,
);
console.log("memory " + (memory.buffer.byteLength / 1048576).toFixed(0) + " MiB");
