// Builds the site into dist/: bundles the page and its workers, and writes
// the compiler's WebAssembly and the packed std cache, compressed and named by
// their contents, the examples, the track and tree-sitter-cheby's grammar.
//
//     node build.mjs <std cache dir>
//
// The cache comes from the compiler's prefill binary (compiler/). Only the
// part of it that the WebAssembly module reads is shipped: trim.mjs finds it
// by running the module over every std module, the examples and the track's
// exercises (D-2454).
//
// The grammar is built with the tree-sitter CLI: `TREE_SITTER` names it, or
// else `tree-sitter` on PATH. `TREE_SITTER_WASM` names a grammar built
// already.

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
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { MANIFEST, capabilitiesOf, forPage, inBrowser, nameOf } from "./src/manifest.mjs";
import { trim } from "./trim.mjs";
import { parseToml } from "../track/verify.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
const cacheDir = process.argv[2];
if (!cacheDir) throw new Error("usage: node build.mjs <std cache dir>");
mkdirSync(dist, { recursive: true });

// The examples that the page offers leave out those that import what a
// browser's page does not give a program (D-2274). What an example opens by
// itself its manifest says, in `capabilities`.
const NEEDS_HOST = /^import std::(file|filepath|http|net|process)$/m;

/** Bundles the page and its workers, and copies its HTML and styles. */
async function bundle(assets) {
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
    minify: !process.env.DEV,
    target: "es2022",
    logLevel: "warning",
    loader: { ".scm": "text" },
    define: { ASSETS: JSON.stringify(assets) },
  });
}

// `node build.mjs --pages` rebuilds only the page, over the assets in dist/.
if (process.argv[2] === "--pages") {
  const named = (prefix) =>
    readdirSync(dist).find((file) => file.startsWith(prefix) && file.endsWith(".gz"));
  await bundle({ cache: named("std-cache."), wasm: named("cheby_playground.") });
  process.exit(0);
}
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
  const manifest = readFileSync(join(dir, MANIFEST), "utf8");
  if (!capabilitiesOf(manifest).every(inBrowser)) continue;
  const pkg = nameOf(manifest);
  if (!pkg || !files["main.cheby"]) continue;
  files[MANIFEST] = forPage(manifest);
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
console.log(`examples: ${examples.length}`);

// The track: its sections in order, and each exercise with its files.
const trackDir = join(here, "../track");
const trackToml = parseToml(readFileSync(join(trackDir, "track.toml"), "utf8"));
const track = {
  introduction: readFileSync(join(trackDir, "introduction.md"), "utf8"),
  sections: trackToml.section.map(({ title, blurb, exercises }) => ({ title, blurb, exercises })),
  exercises: {},
};
const exerciseDirs = [];
const work = mkdtempSync(join(tmpdir(), "cheby-track-"));
for (const slug of track.sections.flatMap((section) => section.exercises)) {
  const dir = join(trackDir, "exercises", slug);
  const meta = parseToml(readFileSync(join(dir, "exercise.toml"), "utf8"));
  // The manifest is the one file of an exercise outside src/.
  const read = (from, path) => {
    const text = readFileSync(join(from, path), "utf8");
    return path === MANIFEST ? forPage(text) : text;
  };
  const files = { [MANIFEST]: read(dir, MANIFEST) };
  for (const file of readdirSync(join(dir, "src")).sort())
    files[file] = readFileSync(join(dir, "src", file), "utf8");
  const solution = {};
  for (const path of meta.editable) {
    solution[path.replace(/^src\//, "")] = read(join(dir, ".meta/example"), path);
  }
  track.exercises[slug] = {
    slug,
    title: meta.title,
    kind: meta.kind,
    blurb: meta.blurb,
    concepts: meta.concepts,
    prerequisites: meta.prerequisites,
    difficulty: meta.difficulty,
    package: nameOf(files[MANIFEST]),
    introduction: optional(join(dir, "introduction.md")),
    instructions: readFileSync(join(dir, "instructions.md"), "utf8"),
    hints: readFileSync(join(dir, "hints.md"), "utf8"),
    files,
    editable: meta.editable.map((path) => path.replace(/^src\//, "")),
    tests: meta.tests.map((path) => path.replace(/^src\//, "")),
    solution,
  };
  // The solved exercise, for trim.mjs, whose test builds must find what they read.
  const solved = join(work, slug);
  cpSync(dir, solved, { recursive: true, filter: (path) => !path.includes(".meta") });
  cpSync(join(dir, ".meta/example"), solved, { recursive: true });
  exerciseDirs.push(solved);
}
writeFileSync(join(dist, "track.json"), JSON.stringify(track));
console.log(`track: ${Object.keys(track.exercises).length} exercises`);

// The cache's files that the module reads, packed as src/pack.mjs reads them.
const wasm = join(here, "../compiler/target/wasm32-wasip1/release/cheby_playground.wasm");
const trimmed = mkdtempSync(join(tmpdir(), "cheby-cache-"));
const kept = await trim(wasm, cacheDir, trimmed, [...exampleDirs, ...exerciseDirs]);
rmSync(work, { recursive: true, force: true });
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
// The big files are gzipped, since not every static host compresses them,
// and named by their contents, so that a browser keeps them until they change.
const hashed = (name, data) => {
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  const file = name.replace(/(\.[a-z]+)$/, `.${hash}$1.gz`);
  writeFileSync(join(dist, file), gzipSync(data, { level: 9 }));
  return file;
};
for (const old of readdirSync(dist)) {
  if (old.endsWith(".gz") || old.endsWith(".wasm") || old.endsWith(".bin")) rmSync(join(dist, old));
}
const assets = {
  cache: hashed("std-cache.bin", Buffer.concat(parts)),
  wasm: hashed("cheby_playground.wasm", readFileSync(wasm)),
};

// tree-sitter-cheby, for highlighting, and web-tree-sitter's runtime.
const grammar = process.env.TREE_SITTER_WASM;
if (grammar) {
  cpSync(grammar, join(dist, "tree-sitter-cheby.wasm"));
} else {
  const cli = process.env.TREE_SITTER ?? "tree-sitter";
  execFileSync(
    cli,
    [
      "build",
      "--wasm",
      "-o",
      join(dist, "tree-sitter-cheby.wasm"),
      join(here, "../tree-sitter-cheby"),
    ],
    {
      stdio: "inherit",
    },
  );
}
cpSync(
  join(here, "node_modules/web-tree-sitter/web-tree-sitter.wasm"),
  join(dist, "web-tree-sitter.wasm"),
);
await bundle(assets);
