// Builds the playground into dist/: bundles the page and its workers, and
// copies the compiler's WebAssembly, the packed std cache and the examples.
//
//     node build.mjs <std cache dir>
//
// The cache comes from the compiler's prefill binary (playground/compiler).
// Only the part of it that the WebAssembly module reads is shipped: trim.mjs
// finds it by running the module over every std module and the examples
// (D-2454).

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
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { trim } from "./trim.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
const cacheDir = process.argv[2];
if (!cacheDir) throw new Error("usage: node build.mjs <std cache dir>");
mkdirSync(dist, { recursive: true });

// The examples that the page offers: those that need no file, network or
// process, which a browser's page does not give a program (D-2274).
const NEEDS_HOST = /^import std::(file|filepath|http|net|process)$|io::read_file/m;
const examplesDir = join(here, "../cheby/docs/examples");
const examples = [];
const exampleDirs = [];
const optional = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");
for (const name of readdirSync(examplesDir).sort()) {
  const dir = join(examplesDir, name);
  const src = join(dir, "src");
  if (!existsSync(src)) continue;
  const files = {};
  for (const file of readdirSync(src).sort()) {
    // A module's foreign JS files (D-208) sit beside it.
    if (file.endsWith(".cheby") || file.endsWith(".mjs")) {
      files[file] = readFileSync(join(src, file), "utf8");
    }
  }
  if (Object.values(files).some((text) => NEEDS_HOST.test(text))) continue;
  const manifest = readFileSync(join(dir, "cheby.toml"), "utf8");
  const pkg = /^name = "([^"]+)"/m.exec(manifest)?.[1];
  if (!pkg || !files["main.cheby"]) continue;
  examples.push({
    name,
    package: pkg,
    files,
    stdin: optional(join(dir, "stdin")),
    args: optional(join(dir, "args")),
    env: optional(join(dir, "env")),
    expected: optional(join(dir, "expected.stdout")),
  });
  exampleDirs.push(dir);
}
writeFileSync(join(dist, "examples.json"), JSON.stringify(examples));

// The cache's files that the module reads, packed as src/pack.mjs reads them.
const wasm = join(here, "../compiler/target/wasm32-wasip1/release/cheby_playground.wasm");
const trimmed = mkdtempSync(join(tmpdir(), "cheby-cache-"));
const kept = await trim(wasm, cacheDir, trimmed, exampleDirs);
console.log(`cache: kept ${kept.files} files, ${(kept.bytes / 1048576).toFixed(1)} MiB`);
const parts = [];
const walk = (dir) => {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else {
      const key = Buffer.from(relative(trimmed, path).split("\\").join("/"));
      const data = readFileSync(path);
      const head = Buffer.alloc(4);
      head.writeUInt32LE(key.length);
      const size = Buffer.alloc(4);
      size.writeUInt32LE(data.length);
      parts.push(head, key, size, data);
    }
  }
};
walk(trimmed);
rmSync(trimmed, { recursive: true, force: true });
writeFileSync(join(dist, "std-cache.bin"), Buffer.concat(parts));

cpSync(wasm, join(dist, "cheby_playground.wasm"));
cpSync(join(here, "index.html"), join(dist, "index.html"));
cpSync(join(here, "style.css"), join(dist, "style.css"));

await build({
  entryPoints: {
    main: join(here, "src/main.mjs"),
    "compiler.worker": join(here, "src/compiler.worker.mjs"),
    "runner.worker": join(here, "src/runner.worker.mjs"),
  },
  outdir: dist,
  bundle: true,
  format: "esm",
  minify: true,
  target: "es2022",
  logLevel: "warning",
});
