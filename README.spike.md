# The playground spike

The compiler, the formatter and the language server in a browser, with no
server (D-2447 to D-2456, ADR-0101). CI builds none of this yet.

- `compiler/`: the crate `cheby_playground`, outside the workspace. Its
  library is the WebAssembly module, and its `prefill` binary fills a build
  cache with std's records natively (D-2450). `build.rs` computes the build
  ID that both share (D-2453). The module evaluates a package's constants
  through the JS back end, with a program that its host runs (D-2455).
- `web/`: the page, CodeMirror 6 and two workers, one for the compiler and
  the language server and one for the program. The page edits a package of
  several modules, with arguments, environment and standard input (D-2456).
  `trim.mjs` picks the files of the cache that the module reads (D-2454).
- `spike/`: the module in Node, for measuring: `node.mjs` checks, builds and
  runs a package, and `lsp.mjs` opens one in the language server.

Build and serve it:

```sh
rustup target add wasm32-wasip1
cargo build --manifest-path playground/compiler/Cargo.toml \
  --target wasm32-wasip1 --release --lib
cargo build --manifest-path playground/compiler/Cargo.toml --profile prefill --bin prefill
umask 022   # the cache refuses a directory that others may write
playground/compiler/target/prefill/prefill "$CACHE"
cd playground/web
npm install
node build.mjs "$CACHE"   # runs trim.mjs, so it needs the WebAssembly module
node serve.mjs   # http://localhost:8040/
```

The page offers the 30 examples that need no file, network or process. A check
or a build that takes longer than 30 s, such as one whose constant never ends,
restarts the compiler's worker, and so does Stop during a check or a build.
