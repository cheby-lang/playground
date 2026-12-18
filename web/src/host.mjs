// The compiler's imports from its host besides WASI: `cheby_host.eval`, which
// runs the program that evaluates a package's constants through the JS back
// end (D-2448). The compiler worker, build.mjs's trimming and the Node spike
// share it.

/**
 * Runs the program that evaluates constants, one ES module without imports,
 * and gives what its `run` returns. A module cannot be imported
 * synchronously, so it runs as a function: its export and the line that
 * starts it as a host's entry, the one use of `import.meta`, are dropped.
 */
export function evaluateConstants(text) {
  const body = text
    .replace(/^export \{ run \};$/m, "")
    .replace(/^if \(\$isEntry\(import\.meta\)\) run\(\)\.then\(\$finish\);$/m, "");
  return new Function(`${body}\nreturn run;`)()();
}

/**
 * The import object's `cheby_host`. `exports` gives the instance's exports,
 * which exist only once it is instantiated. The answer is memory from
 * `cheby_alloc`: 4 little-endian bytes, 0 when the program ran and 1 when it
 * did not, 4 of length, then the UTF-8 of what `run` returned or of why it
 * did not run.
 */
export function hostImports(exports) {
  return {
    eval(ptr, len) {
      const { memory, cheby_alloc } = exports();
      const text = new TextDecoder().decode(new Uint8Array(memory.buffer, ptr, len));
      let failed = 0;
      let answer;
      try {
        answer = evaluateConstants(text);
      } catch (error) {
        failed = 1;
        answer = String(error?.stack ?? error);
      }
      const bytes = new TextEncoder().encode(answer);
      const at = cheby_alloc(8 + bytes.length);
      const view = new DataView(memory.buffer);
      view.setUint32(at, failed, true);
      view.setUint32(at + 4, bytes.length, true);
      new Uint8Array(memory.buffer, at + 8, bytes.length).set(bytes);
      return at;
    },
  };
}
