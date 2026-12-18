# Cheby playground

[Cheby](https://github.com/cheby-lang/cheby) in the browser, with no server, at
<https://cheby-lang.github.io/playground/>:

- **Learn**: a track of 61 exercises, in the manner of Exercism, from the first
  function to fibers, property tests and JavaScript interop. Each concept
  exercise starts with a lesson. Its tests run in the page, and your code and
  progress stay in your browser.
- **Playground**: a package of several modules with highlighting, hover,
  completion, go to definition, format on Ctrl+S (⌘S on a Mac), interactive
  standard input, share links, and views of the JS and the MIR that the
  compiler makes.
- **Docs**: the documentation of the standard library.

The compiler, the formatter and the language server run as WebAssembly in a
worker (D-2447 to D-2463 in cheby's decision log, and its ADR-0101).

## Layout

- `cheby/` and `tree-sitter-cheby/`: the language and its editor grammar, as
  git submodules. CI checks that this repository uses cheby's Rust toolchain,
  and that the grammar is at the commit that cheby pins (D-2460).
- `compiler/`: the crate `cheby_playground`. Its library is the WebAssembly
  module. Its `prefill` binary runs natively and fills a build cache with
  std's compiled records (D-2450). `build.rs` computes the build ID that both
  share (D-2453). To evaluate a package's constants, the module compiles them
  to a JavaScript program, which the page runs (D-2455). `vendor/` holds the
  copies of `region` and `cranelift-jit` with WASI stubs (D-2452).
- `web/`: the site. It has CodeMirror 6, a worker for the compiler and the
  language server, and a worker for the program or the tests. `trim.mjs` picks
  the files of the cache that the module reads (D-2454). `test/` drives the
  built site in Chromium.
- `track/`: the exercises. [`track/FORMAT.md`](track/FORMAT.md) describes
  them, and `track/verify.mjs` checks each one on native and on JS (D-2461).
- `spike/`: scripts that run the module in Node, for measuring. `node.mjs`
  checks, builds and runs a package, `lsp.mjs` opens one in the language
  server, and `test.mjs` runs a package's tests.

## Build and serve

```sh
git submodule update --init
cargo build --manifest-path compiler/Cargo.toml --target wasm32-wasip1 --release --lib
cargo build --manifest-path compiler/Cargo.toml --profile prefill --bin prefill
umask 022   # the cache refuses a directory that others may write
compiler/target/prefill/prefill "$CACHE"
cd web
npm install
# needs the WebAssembly module, which trim.mjs runs, and tree-sitter's CLI
TREE_SITTER=../tree-sitter-cheby/node_modules/.bin/tree-sitter node build.mjs "$CACHE"
node serve.mjs   # http://localhost:8040/
```

`DEV=1 node build.mjs --pages` rebuilds only the page's code, unminified, over
the assets in `dist/`.

## Test

```sh
cargo build --manifest-path cheby/Cargo.toml -p cheby_cli
node track/verify.mjs --cheby cheby/target/debug/cheby   # every exercise, or name some
cd web
npx playwright install chromium
npm test   # the built site in Chromium
```

## Limits

- The page offers the 30 examples that need no file, network or process.
- The compiler's worker restarts when a check or a build takes longer than
  30 s, or when you press Stop during one. A program is stopped when it runs
  longer than 60 s, not counting the time it waits for input, or prints more
  than 1 MiB.
- The time limit of `[const-eval]` applies to constants evaluated in the page
  (D-2458). A constant that hashes, with `std::digest` or `uuid::v5`, does
  not compile here: a browser can hash only while a program runs (D-2459).

## Licence

MIT or Apache-2.0, at your option.
