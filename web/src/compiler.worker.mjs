// The compiler worker: runs cheby_playground.wasm over an in-memory file
// system, with the package at /work and the std cache at /cache.
//
// Requests are {id, op, ...}, where op is init, check, build or format;
// replies are {id, ...the compiler's JSON}. check and build carry the package,
// {name, files, release}, where files maps each module's file name under src/
// to its text, and format carries {source}. A message {sync: {name, files}}
// writes a package's files without a reply, for the language server, which
// reads from /work the modules that the editor does not show. A message
// {lsp} carries one JSON-RPC message of the language server's client, and the
// server's messages come back the same way.

import {
  ConsoleStdout,
  Directory,
  File,
  OpenFile,
  PreopenDirectory,
  WASI,
} from "@bjorn3/browser_wasi_shim";
import { hostImports } from "./host.mjs";
import { unpack } from "./pack.mjs";

const ERRNO_INVAL = 28;
const ERRNO_NOTSUP = 58;
const manifest = (name) => `name = "${name}"\nversion = "0.1.0"\ntargets = ["js"]\n`;

/** A shim directory's contents from a tree of maps. */
function contents(tree) {
  const out = new Map();
  for (const [name, value] of tree) {
    out.set(name, value instanceof Map ? new Directory(contents(value)) : new File(value));
  }
  return out;
}

const ready = (async () => {
  const started = performance.now();
  const [module, pack] = await Promise.all([
    WebAssembly.compileStreaming(fetch(new URL("./cheby_playground.wasm", import.meta.url))),
    fetch(new URL("./std-cache.bin", import.meta.url)).then((r) => r.arrayBuffer()),
  ]);
  const fetched = performance.now();
  const toml = new File(new TextEncoder().encode(manifest("playground")));
  const src = new Directory(new Map([["main.cheby", new File(new Uint8Array())]]));
  const work = new Map([
    ["cheby.toml", toml],
    ["src", src],
  ]);
  const tmp = new Map();
  const cache = contents(unpack(new Uint8Array(pack)));
  const wasi = new WASI(
    [],
    ["CHEBY_CACHE=/cache", "TMPDIR=/tmp"],
    [
      new OpenFile(new File(new Uint8Array())),
      ConsoleStdout.lineBuffered((line) => console.log(line)),
      ConsoleStdout.lineBuffered((line) => console.warn(line)),
      new PreopenDirectory("/work", work),
      new PreopenDirectory("/cache", cache),
      new PreopenDirectory("/tmp", tmp),
    ],
    { debug: false },
  );
  // The in-memory file system has no symbolic links, and WASI's answer to
  // reading a link that is not one is EINVAL, which std's canonicalize
  // expects; the shim answers ENOTSUP.
  const readlink = wasi.wasiImport.path_readlink;
  wasi.wasiImport.path_readlink = (...args) => {
    const errno = readlink(...args);
    return errno === ERRNO_NOTSUP ? ERRNO_INVAL : errno;
  };
  // The compiler evaluates the constants of a package through the JS back
  // end: it hands this worker the program, which runs here, synchronously.
  let exports;
  const instance = await WebAssembly.instantiate(module, {
    wasi_snapshot_preview1: wasi.wasiImport,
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
  const loaded = performance.now();
  /** Writes the package `name` whose modules are `files` to /work. */
  const write = (name, files) => {
    toml.data = new TextEncoder().encode(manifest(name));
    for (const old of [...src.contents.keys()]) {
      if (!(old in files)) src.contents.delete(old);
    }
    for (const [file, text] of Object.entries(files)) {
      const data = new TextEncoder().encode(text);
      const entry = src.contents.get(file);
      if (entry) entry.data = data;
      else src.contents.set(file, new File(data));
    }
  };
  return {
    call,
    write,
    memory,
    timing: { fetch: fetched - started, instantiate: loaded - fetched },
  };
})();

// The language server runs on this thread too: each turn handles what has
// arrived and gives the time until the server's next deadline, such as the
// end of a debounce, when it wants another turn.
let wake = null;
function turnServer(compiler, messages) {
  const out = compiler.call({ op: "lsp", messages });
  if (out.error) {
    console.error("lsp:", out.error);
    return;
  }
  for (const message of out.sent) postMessage({ lsp: JSON.stringify(message) });
  clearTimeout(wake);
  if (out.wake !== null && out.ended === null) {
    wake = setTimeout(() => turnServer(compiler, []), Math.max(1, Math.ceil(out.wake)));
  }
}

self.onmessage = async ({ data }) => {
  if (data.lsp !== undefined) {
    turnServer(await ready, [JSON.parse(data.lsp)]);
    return;
  }
  if (data.sync !== undefined) {
    (await ready).write(data.sync.name, data.sync.files);
    return;
  }
  const { id, op, source, name, files, release } = data;
  try {
    const compiler = await ready;
    if (op === "init") {
      postMessage({ id, ok: true, timing: compiler.timing });
      return;
    }
    let reply;
    if (op === "format") {
      reply = compiler.call({ op, text: source });
    } else {
      compiler.write(name, files);
      reply = compiler.call({ op, root: "/work", cache: "/cache", release: Boolean(release) });
    }
    reply.memory = compiler.memory.buffer.byteLength;
    postMessage({ id, ...reply });
  } catch (error) {
    postMessage({ id, ok: false, error: String(error?.stack ?? error) });
  }
};
