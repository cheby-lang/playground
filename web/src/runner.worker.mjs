// The runner worker: imports a program that the compiler built and calls
// its run (D-2254). The page ends a program that runs too long by
// terminating this worker.
//
// A foreign JS file of the package (D-208) may write with `console`, which
// a page does not show: its `log` and `info` go to the program's standard
// output and its `warn` and `error` to standard error, in order with what
// the program writes.

const line = (args) => `${args.map((arg) => (typeof arg === "string" ? arg : String(arg))).join(" ")}\n`;
console.log = console.info = (...args) => postMessage({ stdout: line(args) });
console.warn = console.error = (...args) => postMessage({ stderr: line(args) });

self.onmessage = async ({ data }) => {
  const { program, stdin = "", args = [], env = {} } = data;
  const url = URL.createObjectURL(new Blob([program], { type: "text/javascript" }));
  try {
    const { run } = await import(url);
    const status = await run({
      stdout: (text) => postMessage({ stdout: String(text) }),
      stderr: (text) => postMessage({ stderr: String(text) }),
      stdin,
      args,
      env,
    });
    postMessage({ done: true, status });
  } catch (error) {
    postMessage({ stderr: String(error?.stack ?? error), done: true, status: 101 });
  } finally {
    URL.revokeObjectURL(url);
  }
};
