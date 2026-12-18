// The runner worker: imports what the compiler built and runs it. The page
// ends a run that takes too long by terminating this worker.
//
// The first message is the job: `{ program, stdin, args, env }` runs a
// program, whose `run` gives its exit status (D-2254), and `{ tests }` runs
// the tests of a page's test build, whose `run` gives each test's failure
// (D-2457). Without `stdin`, standard input comes from the page: the worker
// says `{ reading: true }` when the program waits for it, and the page sends
// `{ input }` with the text typed or `{ input: null }` at its end.
//
// A foreign JS file of the package (D-208) may write with `console`, which a
// page does not show: its `log` and `info` go to standard output and its
// `warn` and `error` to standard error, in order with what the program
// writes.

const line = (args) =>
  `${args.map((arg) => (typeof arg === "string" ? arg : String(arg))).join(" ")}\n`;
console.log = console.info = (...args) => postMessage({ stdout: line(args) });
console.warn = console.error = (...args) => postMessage({ stderr: line(args) });

/** Standard input typed on the page, as an asynchronous iterable. */
function typed() {
  const lines = [];
  let waiting = null;
  self.onmessage = ({ data }) => {
    const chunk =
      data.input === null ? { done: true, value: undefined } : { done: false, value: data.input };
    if (waiting !== null) {
      postMessage({ reading: false });
      waiting(chunk);
      waiting = null;
    } else {
      lines.push(chunk);
    }
  };
  return {
    [Symbol.asyncIterator]: () => ({
      next: () => {
        if (lines.length > 0) return Promise.resolve(lines.shift());
        postMessage({ reading: true });
        return new Promise((resolve) => (waiting = resolve));
      },
    }),
  };
}

self.onmessage = async ({ data }) => {
  const url = URL.createObjectURL(
    new Blob([data.program ?? data.tests], { type: "text/javascript" }),
  );
  try {
    const { run } = await import(url);
    if (data.tests !== undefined) {
      const failures = await run({
        onBegin: (i) => postMessage({ begin: i }),
        onOutput: (i, text, isError) => postMessage(isError ? { stderr: text } : { stdout: text }),
        onEnd: (i, failure) => postMessage({ end: i, failure }),
      });
      postMessage({ done: true, failures });
      return;
    }
    const status = await run({
      stdout: (text) => postMessage({ stdout: String(text) }),
      stderr: (text) => postMessage({ stderr: String(text) }),
      stdin: data.stdin ?? typed(),
      args: data.args ?? [],
      env: data.env ?? {},
    });
    postMessage({ done: true, status });
  } catch (error) {
    postMessage({ stderr: `${error?.stack ?? error}\n`, done: true, status: 101, failures: [] });
  } finally {
    URL.revokeObjectURL(url);
  }
};
