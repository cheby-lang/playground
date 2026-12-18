# cranelift-jit 0.138.0, with a stub for WASI

This is `cranelift-jit` 0.138.0 from crates.io with one change in
`src/backend.rs`: on `target_os = "wasi"`, `lookup_with_dlsym` finds no
symbol, since WASI has no `dlsym`. The browser build of the compiler
(`playground/compiler`) targets `wasm32-wasip1` and links the JIT through
`cheby_driver`, but never starts it. The workspace does not use this copy.
