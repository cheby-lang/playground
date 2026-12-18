// Checks the exercises of the track: each one's files are there, its stub
// compiles and fails, and its example passes on native and on JavaScript.
//
//     node track/verify.mjs [--cheby <path>] [--no-native] [slug...]
//
// With no slug it checks every exercise under track/exercises/.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const exercises = join(here, "exercises");

/** The keys of the small TOML files of the track: strings, numbers and lists of strings. */
export function parseToml(text) {
  const out = {};
  let section = out;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "").trim();
    if (line === "" || line.startsWith("#")) continue;
    const table = /^\[\[(.+)\]\]$/.exec(line);
    if (table) {
      out[table[1]] ??= [];
      section = {};
      out[table[1]].push(section);
      continue;
    }
    const m = /^([A-Za-z_][\w-]*)\s*=\s*(.*)$/.exec(line);
    if (!m) throw new Error(`not TOML that the track reads: ${raw}`);
    section[m[1]] = JSON.parse(m[2]);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  let cheby = "cheby";
  let native = true;
  const slugs = [];
  for (let i = 0; i < args.length; i++) {
    // A path is the caller's, and each command runs in an exercise's directory.
    if (args[i] === "--cheby") cheby = args[++i].includes("/") ? resolve(args[i]) : args[i];
    else if (args[i] === "--no-native") native = false;
    else slugs.push(args[i]);
  }
  const all = slugs.length > 0 ? slugs : readdirSync(exercises).sort();
  const run = (cwd, ...rest) => {
    const r = spawnSync(cheby, rest, {
      cwd,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    if (r.error) return { code: null, out: `cannot run ${cheby}: ${r.error.message}` };
    return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
  };
  let failed = 0;
  for (const slug of all) {
    const dir = join(exercises, slug);
    const problems = [];
    const meta = parseToml(readFileSync(join(dir, "exercise.toml"), "utf8"));
    for (const key of [
      "slug",
      "title",
      "kind",
      "blurb",
      "concepts",
      "prerequisites",
      "difficulty",
      "editable",
      "tests",
    ]) {
      if (meta[key] === undefined) problems.push(`exercise.toml has no ${key}`);
    }
    if (meta.slug !== slug) problems.push(`exercise.toml's slug is ${meta.slug}`);
    const needed = [
      "instructions.md",
      "hints.md",
      "cheby.toml",
      ...(meta.kind === "concept" ? ["introduction.md"] : []),
    ];
    for (const file of [...needed, ...(meta.editable ?? []), ...(meta.tests ?? [])]) {
      if (!existsSync(join(dir, file))) problems.push(`missing ${file}`);
    }
    for (const file of meta.editable ?? []) {
      if (!existsSync(join(dir, ".meta/example", file)))
        problems.push(`missing .meta/example/${file}`);
    }
    if (problems.length === 0) {
      const work = mkdtempSync(join(tmpdir(), `track-${slug}-`));
      try {
        cpSync(dir, work, { recursive: true, filter: (p) => !p.includes(".meta") });
        const fmt = run(work, "fmt", "--check");
        if (fmt.code !== 0) problems.push(`cheby fmt --check fails:\n${fmt.out}`);
        const stub = run(work, "test", "--target", "js");
        if (/^error(\[\w+\])?:/m.test(stub.out))
          problems.push(`the stub does not compile:\n${stub.out}`);
        else if (stub.code === 0) problems.push("every test passes against the stub");
        cpSync(join(dir, ".meta/example"), work, { recursive: true });
        for (const target of native ? ["native", "js"] : ["js"]) {
          const example = run(work, "test", "--target", target);
          if (example.code !== 0) problems.push(`the example fails on ${target}:\n${example.out}`);
          else if (/^warning/m.test(example.out))
            problems.push(`the example has warnings on ${target}:\n${example.out}`);
        }
      } finally {
        rmSync(work, { recursive: true, force: true });
      }
    }
    if (problems.length > 0) {
      failed += 1;
      console.log(`FAIL ${slug}\n  ${problems.join("\n  ")}`);
    } else {
      console.log(`ok   ${slug}`);
    }
  }
  console.log(`${all.length - failed} of ${all.length} exercises pass`);
  process.exitCode = failed > 0 ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
