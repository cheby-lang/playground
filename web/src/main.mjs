// The playground page: a CodeMirror editor with a tab per module of the
// package, the compiler in one worker and the program in another.

import { LSPClient, languageServerExtensions } from "@codemirror/lsp-client";
import { basicSetup, EditorView } from "codemirror";
import { EditorState } from "@codemirror/state";
import { cheby } from "./cheby-mode.mjs";

// The examples that build.mjs picked, from dist/ beside this script: each is
// {name, package, files, stdin, args, env, expected}.
const examples = await (await fetch(new URL("./examples.json", import.meta.url))).json();

/** How long a check or a build may take before the compiler is restarted. */
const COMPILE_LIMIT_MS = 30_000;

const $ = (id) => document.getElementById(id);
const output = $("output");
const status = $("status");

const show = (text, kind = "stdout") => {
  const span = document.createElement("span");
  span.className = kind;
  span.textContent = text;
  output.append(span);
};

// The compiler worker, which also runs the language server. A check or a
// build that does not end, such as one whose constant loops, ends with the
// worker: the page starts another.
let compiler = null;
const pending = new Map();
let next = 0;
const handlers = new Set();

function startCompiler() {
  compiler = new Worker(new URL("./compiler.worker.js", import.meta.url), { type: "module" });
  compiler.onmessage = ({ data }) => {
    if (data.lsp !== undefined) {
      for (const handler of handlers) handler(data.lsp);
      return;
    }
    pending.get(data.id)?.(data);
    pending.delete(data.id);
  };
  return ask({ op: "init" });
}

/** The checks and builds under way, which Stop ends by restarting the compiler. */
let compiling = 0;

/**
 * Sends `request` to the compiler and resolves its reply. With `limit`, a
 * request that takes longer restarts the compiler: a constant is evaluated
 * on the compiler's thread, and JS cannot stop it there (D-2448).
 */
const ask = (request, limit = null) =>
  new Promise((resolve) => {
    const id = next++;
    let timer = null;
    if (limit !== null) compiling += 1;
    pending.set(id, (reply) => {
      clearTimeout(timer);
      if (limit !== null) compiling -= 1;
      resolve(reply);
    });
    compiler.postMessage({ id, ...request });
    if (limit !== null) {
      timer = setTimeout(() => {
        restartCompiler(`the compiler took longer than ${limit / 1000} s and was restarted\n`);
      }, limit);
    }
  });

// The language server's transport: JSON strings to and from the worker.
const transport = {
  send: (message) => compiler.postMessage({ lsp: message }),
  subscribe: (handler) => handlers.add(handler),
  unsubscribe: (handler) => handlers.delete(handler),
};
const client = new LSPClient({
  rootUri: "file:///work",
  extensions: languageServerExtensions(),
});

/** Ends the compiler worker and starts another; what it owed gets `why`. */
function restartCompiler(why) {
  compiler.terminate();
  const owed = [...pending.values()];
  pending.clear();
  for (const resolve of owed) resolve({ ok: false, error: why });
  client.disconnect();
  startCompiler();
  sync();
  client.connect(transport);
}

// The package: its name and a state per module, by file name under src/.
// `current` is the module that the editor shows, whose state in `states` is
// stale until `save`.
let packageName = "playground";
let states = new Map();
let current = null;

const editor = new EditorView({ parent: $("editor") });

/** Keeps the shown module's state. */
const save = () => {
  if (current !== null && states.has(current)) states.set(current, editor.state);
};

/** The text of every module. */
const files = () => {
  save();
  const out = {};
  for (const [name, state] of states) out[name] = state.doc.toString();
  return out;
};

/** Writes the package to the compiler's /work, for the language server. */
const sync = () => compiler.postMessage({ sync: { name: packageName, files: files() } });

// A module's foreign JS file (D-208) is a file of the package too, which the
// language server does not read.
const stateFor = (name, text) =>
  EditorState.create({
    doc: text,
    extensions: name.endsWith(".cheby")
      ? [basicSetup, cheby, client.plugin(`file:///work/src/${name}`, "cheby")]
      : [basicSetup],
  });

/** Shows the module `name`. */
function open(name) {
  // The language server reads from /work the module that the editor stops
  // showing.
  sync();
  current = name;
  editor.setState(states.get(name));
  renderTabs();
}

function renderTabs() {
  const tabs = $("tabs");
  tabs.textContent = "";
  for (const name of states.keys()) {
    const tab = document.createElement("button");
    tab.className = name === current ? "tab current" : "tab";
    tab.textContent = name;
    tab.onclick = () => open(name);
    tabs.append(tab);
    if (name !== "main.cheby") {
      const close = document.createElement("button");
      close.className = "close";
      close.textContent = "×";
      close.title = `remove ${name}`;
      close.onclick = () => remove(name);
      tabs.append(close);
    }
  }
  const add = document.createElement("button");
  add.className = "tab";
  add.textContent = "+";
  add.title = "add a module";
  add.onclick = () => {
    const given = prompt("The new module's name, such as shapes, or a foreign file's, such as shapes_ffi.mjs");
    if (!given) return;
    const foreign = given.endsWith(".mjs");
    const name = given.replace(/\.(cheby|mjs)$/, "");
    if (!/^[a-z][a-z0-9_]*$/.test(name)) {
      alert("A module's name is lowercase letters, digits and _, starting with a letter");
      return;
    }
    const file = foreign ? `${name}.mjs` : `${name}.cheby`;
    if (!states.has(file)) states.set(file, stateFor(file, foreign ? "" : "//! \n"));
    open(file);
  };
  tabs.append(add);
  $("package").textContent = packageName;
}

function remove(name) {
  if (!confirm(`Remove ${name}?`)) return;
  if (current === name) open("main.cheby");
  states.delete(name);
  renderTabs();
  sync();
}

/** Loads the example at `index`: its modules and its input. */
function load(index) {
  const example = examples[index];
  packageName = example.package;
  // main.cheby first, then the modules, then their foreign files.
  const rank = (name) => (name === "main.cheby" ? 0 : name.endsWith(".cheby") ? 1 : 2);
  const names = Object.keys(example.files).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  // Leaving the old state closes its file in the language server.
  current = null;
  editor.setState(EditorState.create({ doc: "" }));
  states = new Map(names.map((name) => [name, stateFor(name, example.files[name])]));
  sync();
  current = "main.cheby";
  editor.setState(states.get(current));
  $("stdin").value = example.stdin ?? "";
  $("args").value = example.args ?? "";
  $("env").value = example.env ?? "";
  renderTabs();
}

for (const [i, example] of examples.entries()) {
  $("examples").append(new Option(example.name, String(i)));
}
$("examples").onchange = (e) => load(Number(e.target.value));

const replace = (text) =>
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text } });

let runner = null;
const stop = () => {
  runner?.terminate();
  runner = null;
};

/** The arguments, one per line, and the environment, NAME=value per line. */
const args = () => $("args").value.split("\n").filter((line) => line !== "");
const env = () => {
  const out = {};
  for (const line of $("env").value.split("\n")) {
    const at = line.indexOf("=");
    if (at > 0) out[line.slice(0, at)] = line.slice(at + 1);
  }
  return out;
};

/** Builds the package and runs it; resolves the exit status. */
async function run() {
  stop();
  output.textContent = "";
  status.textContent = "building…";
  const started = performance.now();
  const built = await ask(
    { op: "build", name: packageName, files: files(), release: $("release").checked },
    COMPILE_LIMIT_MS,
  );
  const buildMs = performance.now() - started;
  if (built.diagnostics) show(built.diagnostics, "stderr");
  if (!built.ok) {
    if (built.error) show(built.error, "stderr");
    status.textContent = `build failed in ${buildMs.toFixed(0)} ms`;
    return null;
  }
  status.textContent = `built in ${buildMs.toFixed(0)} ms, running…`;
  return new Promise((resolve) => {
    runner = new Worker(new URL("./runner.worker.js", import.meta.url), { type: "module" });
    const ran = performance.now();
    runner.onmessage = ({ data }) => {
      if (data.stdout !== undefined) show(data.stdout);
      if (data.stderr !== undefined) show(data.stderr, "stderr");
      if (data.done) {
        status.textContent = `built in ${buildMs.toFixed(0)} ms, exit ${data.status} after ${(performance.now() - ran).toFixed(0)} ms`;
        stop();
        resolve(data.status);
      }
    };
    runner.postMessage({ program: built.program, stdin: $("stdin").value, args: args(), env: env() });
  });
}

async function check() {
  const started = performance.now();
  const checked = await ask({ op: "check", name: packageName, files: files() }, COMPILE_LIMIT_MS);
  output.textContent = "";
  show(checked.diagnostics || checked.error || "no problems\n", checked.ok ? "stdout" : "stderr");
  status.textContent = `checked in ${(performance.now() - started).toFixed(0)} ms`;
  return checked;
}

async function format() {
  const formatted = await ask({ op: "format", source: editor.state.doc.toString() });
  if (formatted.text !== undefined) replace(formatted.text);
  else show(formatted.error ?? "", "stderr");
}

$("run").onclick = run;
$("check").onclick = check;
$("format").onclick = format;
$("stop").onclick = () => {
  stop();
  if (compiling > 0) restartCompiler("stopped; the compiler was restarted\n");
  status.textContent = "stopped";
};

status.textContent = "loading the compiler…";
const loadStarted = performance.now();
startCompiler().then(({ timing }) => {
  status.textContent = `compiler ready in ${(performance.now() - loadStarted).toFixed(0)} ms`;
  // For the headless test.
  globalThis.playground = {
    run,
    check,
    format,
    replace,
    load,
    open,
    files,
    examples,
    timing,
    editor,
    output: () => output.textContent,
  };
});
client.connect(transport);
load(0);
