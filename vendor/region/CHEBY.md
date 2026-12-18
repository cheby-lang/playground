# region 3.0.2, with a WASI backend

This is `region` 3.0.2 from crates.io with one change: `src/os/wasi.rs`, a
backend for `target_os = "wasi"` whose calls all fail. `cranelift-jit`
depends on `region`, and without a backend it does not compile for
`wasm32-wasip1`, which the browser build of the compiler targets (the
playground spike). Nothing in a browser starts the JIT, so no call is made.
