// The compiler's worker as the page sees it: requests and their replies, the
// language server's messages, and a watchdog. A check, a build or a test
// build that takes longer than COMPILE_LIMIT_MS ends with the worker, and the
// page starts another: a JS host cannot interrupt the code that evaluates a
// constant in std, which no time limit reaches (D-2458).

export const COMPILE_LIMIT_MS = 30_000;

let worker = null;
const pending = new Map();
let next = 0;
const handlers = new Set();
const restarted = new Set();
let compiling = 0;

/**
 * The reply to the current worker's `init`, once it has loaded the
 * compiler: `{ ok, timing }`, or `{ ok: false, error }`.
 */
export let ready = null;

/** Starts the worker and resolves once it has loaded the compiler. */
export function start() {
  worker = new Worker(new URL("./compiler.worker.js", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }) => {
    if (data.lsp !== undefined) {
      for (const handler of handlers) handler(data.lsp);
      return;
    }
    pending.get(data.id)?.(data);
    pending.delete(data.id);
  };
  ready = ask({ op: "init" });
  return ready;
}

/**
 * Sends `request` and resolves its reply. A request with `limit` restarts the
 * compiler when it takes longer, and resolves `{ ok: false, error }` then.
 */
export function ask(request, limit = null) {
  return new Promise((resolve) => {
    const id = next++;
    let timer = null;
    if (limit !== null) compiling += 1;
    pending.set(id, (reply) => {
      clearTimeout(timer);
      if (limit !== null) compiling -= 1;
      resolve(reply);
    });
    worker.postMessage({ id, ...request });
    if (limit !== null) {
      timer = setTimeout(() => {
        restart(`the compiler took longer than ${limit / 1000} s and was restarted\n`);
      }, limit);
    }
  });
}

/** Writes a package to the worker's /work without a reply, for the language server. */
export const sync = (name, files) => worker.postMessage({ sync: { name, files } });

/** Whether a check or a build is under way. */
export const isCompiling = () => compiling > 0;

/** Ends the worker and starts another; the requests it owed get `why`. */
export function restart(why) {
  worker.terminate();
  const owed = [...pending.values()];
  pending.clear();
  for (const resolve of owed) resolve({ ok: false, error: why });
  start();
  for (const f of restarted) f();
}

/** Calls `f` after each restart, once the new worker is started. */
export const onRestart = (f) => restarted.add(f);

/** The language server's transport: JSON strings to and from the worker. */
export const transport = {
  send: (message) => worker.postMessage({ lsp: message }),
  subscribe: (handler) => handlers.add(handler),
  unsubscribe: (handler) => handlers.delete(handler),
};
