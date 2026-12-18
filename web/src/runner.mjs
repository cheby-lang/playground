// Runs what the compiler built in the runner worker, within limits: a run
// that writes more than OUTPUT_LIMIT bytes or computes for longer than
// RUN_LIMIT_MS is stopped. Time spent waiting for input typed on the page
// does not count.

export const RUN_LIMIT_MS = 60_000;
export const OUTPUT_LIMIT = 1 << 20;

let worker = null;
let finish = null;

/** Stops the run under way, which ends with `why`. */
export function stop(why = "stopped\n") {
  if (worker === null) return;
  worker.terminate();
  worker = null;
  finish?.(why);
}

export const isRunning = () => worker !== null;

/**
 * Runs `job`, as runner.worker.mjs takes it, and resolves what its `done`
 * message says, with `stopped` set to why the run was cut short.
 * `on.output(text, isError)`, `on.reading(isReading)`, `on.begin(i)` and
 * `on.end(i, failure)` follow the run.
 */
export function run(job, on) {
  stop();
  return new Promise((resolve) => {
    const me = new Worker(new URL("./runner.worker.js", import.meta.url), { type: "module" });
    worker = me;
    let written = 0;
    let used = 0;
    let since = performance.now();
    let timer = null;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => stop(`\nthe program computed for ${RUN_LIMIT_MS / 1000} s and was stopped\n`),
        Math.max(0, RUN_LIMIT_MS - used),
      );
    };
    finish = (why) => {
      clearTimeout(timer);
      on.reading?.(false);
      finish = null;
      resolve({ stopped: why, status: null, failures: null });
    };
    arm();
    me.onmessage = ({ data }) => {
      if (worker !== me) return;
      const text = data.stdout ?? data.stderr;
      if (text !== undefined) {
        written += text.length;
        if (written > OUTPUT_LIMIT) {
          on.output(
            text.slice(0, Math.max(0, text.length - (written - OUTPUT_LIMIT))),
            data.stderr !== undefined,
          );
          stop(`\nthe program wrote more than ${OUTPUT_LIMIT >> 20} MiB and was stopped\n`);
          return;
        }
        on.output(text, data.stderr !== undefined);
      }
      if (data.reading !== undefined) {
        on.reading?.(data.reading);
        if (data.reading) {
          used += performance.now() - since;
          clearTimeout(timer);
        } else {
          since = performance.now();
          arm();
        }
      }
      if (data.begin !== undefined) on.begin?.(data.begin);
      if (data.end !== undefined) on.end?.(data.end, data.failure);
      if (data.done) {
        clearTimeout(timer);
        me.terminate();
        worker = null;
        finish = null;
        on.reading?.(false);
        resolve({ stopped: null, status: data.status ?? null, failures: data.failures ?? null });
      }
    };
    me.postMessage(job);
  });
}

/** Hands a line typed on the page to the program, or the input's end with null. */
export const input = (text) => worker?.postMessage({ input: text });
