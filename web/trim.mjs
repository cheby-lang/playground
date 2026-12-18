// Picks the files of a prefilled build cache that the compiler's WebAssembly
// reads (D-2454). `prefill` also writes records that only a native build
// reads, so build.mjs ships the part that a run of the module opens instead
// of the whole cache.
//
//     node trim.mjs <wasm> <prefilled cache> <out dir> [package dir...]
//
// The module runs in Node over a copy of the cache, with `path_open` of WASI
// wrapped to note every path it opens. It checks and builds, as a
// development build and as a release build, a package that imports every
// module of std, and each package given, such as the examples that the page
// offers. The files of the cache that it opened are copied to the out dir.
// Every std module's records are among them, so a program that the page
// never ran needs no others.

import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WASI } from "node:wasi";
import { hostImports } from "./src/host.mjs";

const manifest = (name) => `name = "${name}"\nversion = "0.1.0"\ntargets = ["js"]\n`;

/** The name in the cheby.toml of the package at `dir`. */
const nameOf = (dir) =>
  /^name = "([^"]+)"/m.exec(readFileSync(join(dir, "cheby.toml"), "utf8"))?.[1];

/** The modules of std under `dir`, as import paths, sorted. */
function stdModules(dir, prefix = "std") {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...stdModules(path, `${prefix}::${name}`));
    else if (name.endsWith(".cheby")) out.push(`${prefix}::${name.slice(0, -".cheby".length)}`);
  }
  return out;
}

/** The files under `dir`, relative to it, with `/`. */
function filesUnder(dir, base = dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(path, base));
    else out.push(relative(base, path).split("\\").join("/"));
  }
  return out;
}

/**
 * Trims `prefilled` into `out`: `packages` are directories of packages, each
 * with a cheby.toml and src/. Gives the number of files and of bytes kept.
 */
export async function trim(wasmPath, prefilled, out, packages = []) {
  const here = dirname(fileURLToPath(import.meta.url));
  const scratch = mkdtempSync(join(tmpdir(), "cheby-trim-"));
  try {
    const cache = join(scratch, "cache");
    cpSync(prefilled, cache, { recursive: true });
    const work = join(scratch, "work");
    mkdirSync(work);
    const everyStd = join(scratch, "every-std");
    mkdirSync(join(everyStd, "src"), { recursive: true });
    writeFileSync(join(everyStd, "cheby.toml"), manifest("playground"));
    const lines = stdModules(join(here, "../cheby/std"))
      .map((m) => `import ${m}\n`)
      .join("");
    writeFileSync(
      join(everyStd, "src/main.cheby"),
      `//! Every module of std.\n\n${lines}\nfn main() {\n  io::println("hi")\n}\n\ntest "a property" {\n  use x <- property::for_all(gen::int())\n  assert x == x\n}\n`,
    );

    const wasi = new WASI({
      version: "preview1",
      preopens: { "/work": work, "/cache": cache },
      env: { CHEBY_CACHE: "/cache", TMPDIR: "/work/tmp" },
    });
    const wasiImports = wasi.getImportObject();
    const opened = new Set();
    let exports;
    const pathOpen = wasiImports.wasi_snapshot_preview1.path_open;
    wasiImports.wasi_snapshot_preview1.path_open = (fd, dirflags, ptr, len, ...rest) => {
      const bytes = new Uint8Array(exports.memory.buffer, ptr, len);
      opened.add(new TextDecoder().decode(bytes));
      return pathOpen(fd, dirflags, ptr, len, ...rest);
    };
    const module = await WebAssembly.compile(readFileSync(wasmPath));
    const instance = await WebAssembly.instantiate(module, {
      ...wasiImports,
      cheby_host: hostImports(() => exports),
    });
    exports = instance.exports;
    wasi.initialize(instance);
    exports.cheby_init();
    const call = (request) => {
      const { memory, cheby_alloc, cheby_free, cheby_call } = exports;
      const bytes = new TextEncoder().encode(JSON.stringify(request));
      const ptr = cheby_alloc(bytes.length);
      new Uint8Array(memory.buffer, ptr, bytes.length).set(bytes);
      const at = cheby_call(ptr, bytes.length);
      cheby_free(ptr, bytes.length);
      const length = new DataView(memory.buffer).getUint32(at, true);
      return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, at + 4, length)));
    };

    for (const dir of [everyStd, ...packages]) {
      // The directory itself is the preopen, so only its contents go.
      for (const name of readdirSync(work))
        rmSync(join(work, name), { recursive: true, force: true });
      mkdirSync(join(work, "tmp"));
      writeFileSync(join(work, "cheby.toml"), manifest(nameOf(dir)));
      cpSync(join(dir, "src"), join(work, "src"), { recursive: true });
      // An exercise has no main, so nothing to build but its tests.
      const ops = existsSync(join(dir, "src/main.cheby"))
        ? ["check", "build", "test"]
        : ["check", "test"];
      for (const op of ops) {
        // The page runs tests in the debug profile only.
        for (const release of op === "test" ? [false] : [false, true]) {
          const reply = call({ op, root: "/work", cache: "/cache", release });
          if (!reply.ok) {
            throw new Error(
              `${op} of ${dir} (release ${release}) failed:\n${reply.diagnostics ?? reply.error}`,
            );
          }
        }
      }
    }

    // The paths that the module opened under /cache are relative to it.
    const shipped = new Set(filesUnder(prefilled));
    let files = 0;
    let bytes = 0;
    rmSync(out, { recursive: true, force: true });
    for (const path of [...opened].sort()) {
      if (!shipped.has(path)) continue;
      const from = join(prefilled, path);
      const to = join(out, path);
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
      files += 1;
      bytes += statSync(from).size;
    }
    return { files, bytes };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , wasm, prefilled, out, ...packages] = process.argv;
  if (!out)
    throw new Error("usage: node trim.mjs <wasm> <prefilled cache> <out dir> [package dir...]");
  if (!existsSync(prefilled)) throw new Error(`no cache at ${prefilled}`);
  const { files, bytes } = await trim(wasm, prefilled, out, packages);
  console.log(`kept ${files} files, ${(bytes / 1048576).toFixed(1)} MiB`);
}
