// The workbench: the editor of a package, its toolbar, and the panels of
// output, test results, input, and the JS and MIR that the compiler makes.
// The playground and the exercises share it, each in its mode.

import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { javascript } from "@codemirror/lang-javascript";
import { basicSetup } from "codemirror";
import * as compiler from "./compiler.mjs";
import { PackageEditor } from "./editor.mjs";
import { MANIFEST, browserLimits } from "./manifest.mjs";
import * as runner from "./runner.mjs";
import { download, zip } from "./share.mjs";
import { Terminal } from "./terminal.mjs";
import { report } from "./testreport.mjs";
import { theme } from "./theme.mjs";

const $ = (id) => document.getElementById(id);

export class Workbench {
  /**
   * `hooks` has `status(text)`, `change()`, after each edit, and
   * `lsp(state)`, the language server's state.
   */
  constructor(hooks) {
    this.hooks = hooks;
    this.root = $("workbench");
    // "play" or "exercise" once a view places it.
    this.mode = null;
    this.editor = new PackageEditor($("editor"), $("tabs"), {
      change: () => {
        this.program = null;
        this.hooks.change?.();
      },
      run: () => (this.mode === "play" ? this.run() : this.test()),
      test: () => this.test(),
      format: () => this.formatAll(),
      lsp: (state) => this.hooks.lsp?.(state),
    });
    this.terminal = new Terminal($("panel-output"), (file, line, column) =>
      this.editor.goTo(file, line, column),
    );
    this.program = null;
    this.onTests = null;
    this.dark = false;
    this.codeViews = {};
    for (const button of document.querySelectorAll(".out-tabs button")) {
      button.onclick = () => this.show(button.dataset.panel);
    }
    $("run").onclick = () => this.run();
    $("test").onclick = () => this.test();
    $("stop").onclick = () => this.stop();
    $("format").onclick = () => this.formatAll();
    $("download").onclick = () => this.download();
  }

  connect() {
    this.editor.connect();
  }

  /** Moves the workbench into `slot` and sets its mode: "play" or "exercise". */
  place(slot, mode) {
    if (this.root.parentElement !== slot) slot.append(this.root);
    this.mode = mode;
    this.root.dataset.mode = mode;
    $("test").textContent = mode === "exercise" ? "▶ Run tests" : "Test";
    $("test").classList.toggle("primary", mode === "exercise");
  }

  setDark(dark) {
    this.dark = dark;
    this.editor.setDark(dark);
    for (const view of Object.values(this.codeViews)) view.destroy();
    this.codeViews = {};
    for (const panel of ["js", "mir"]) {
      if (!$(`panel-${panel}`).hidden) this.show(panel);
    }
  }

  /** Shows the panel `name`: output, tests, input, js or mir. */
  show(name) {
    for (const button of document.querySelectorAll(".out-tabs button")) {
      const on = button.dataset.panel === name;
      button.classList.toggle("current", on);
      button.setAttribute("aria-selected", String(on));
    }
    for (const panel of document.querySelectorAll(".panel"))
      panel.hidden = panel.id !== `panel-${name}`;
    if (name === "js") this.showJs();
    if (name === "mir") this.showMir();
  }

  codeView(name, text, language) {
    const view = this.codeViews[name];
    const extensions = [
      basicSetup,
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      language,
      theme(this.dark),
    ];
    const state = EditorState.create({ doc: text, extensions });
    if (view) view.setState(state);
    else this.codeViews[name] = new EditorView({ state, parent: $(`panel-${name}`) });
  }

  async showJs() {
    if (this.program === null) {
      this.codeView("js", "// building…", javascript());
      const built = await this.build();
      if (!built.ok) {
        this.codeView(
          "js",
          `// the package does not build:\n${commented(built.diagnostics || built.error || "")}`,
          javascript(),
        );
        return;
      }
    }
    this.codeView("js", ownCode(this.program, this.editor.name), javascript());
  }

  async showMir() {
    this.codeView("mir", "building…", []);
    const reply = await compiler.ask(
      { op: "mir", name: this.editor.name, files: this.editor.files() },
      compiler.COMPILE_LIMIT_MS,
    );
    if (!reply.ok) {
      this.codeView("mir", reply.diagnostics || reply.error || "", []);
      return;
    }
    // The package's own modules: std's come first and are long.
    const own = reply.mir
      .split(/^(?=module )/m)
      .filter((unit) => !unit.startsWith("module std::"))
      .join("\n");
    this.codeView("mir", own || reply.mir, []);
  }

  release() {
    return this.mode === "play" && $("release").checked;
  }

  async build() {
    const reply = await compiler.ask(
      { op: "build", name: this.editor.name, files: this.editor.files(), release: this.release() },
      compiler.COMPILE_LIMIT_MS,
    );
    if (reply.ok) this.program = reply.program;
    return reply;
  }

  /**
   * Under an error of a capability that the package does not declare: a
   * button that writes the help's line into cheby.toml, which `declare`, of
   * the compiler's reply, holds. `sent` is the manifest that was compiled.
   */
  offerDeclare(declare, sent) {
    if (!declare || this.editor.readOnly.has(MANIFEST)) return;
    this.terminal.action(`Declare it in ${MANIFEST}`, () => {
      if (this.editor.files()[MANIFEST] !== sent) {
        this.hooks.status(`${MANIFEST} has changed since: build again`);
        return;
      }
      this.editor.replace(MANIFEST, declare.manifest);
      this.editor.open(MANIFEST);
      this.hooks.status(`changed ${MANIFEST}`);
    });
  }

  busy(on) {
    $("stop").disabled = !on;
    $("run").disabled = on;
    $("test").disabled = on;
  }

  /** Builds the package and runs it; resolves its exit status, or null. */
  async run() {
    this.stop();
    this.show("output");
    this.terminal.clear();
    this.busy(true);
    this.hooks.status("building…");
    const started = performance.now();
    const manifest = this.editor.files()[MANIFEST];
    const built = await this.build();
    const buildMs = performance.now() - started;
    if (built.diagnostics) this.terminal.write(built.diagnostics, "stderr");
    if (!built.ok) {
      if (built.error) this.terminal.write(built.error, "stderr");
      this.offerDeclare(built.declare, manifest);
      this.hooks.status(`build failed in ${ms(buildMs)}`);
      this.busy(false);
      return null;
    }
    this.terminal.write(browserLimits(manifest), "note");
    this.hooks.status(`built in ${ms(buildMs)}, running…`);
    const stdin = $("stdin").value;
    const ran = performance.now();
    const result = await runner.run(
      { program: built.program, stdin: stdin === "" ? undefined : stdin, args: args(), env: env() },
      {
        output: (text, isError) => this.terminal.write(text, isError ? "stderr" : "stdout"),
        reading: (on) => this.terminal.reading(on ? (line) => runner.input(line) : null),
      },
    );
    this.busy(false);
    const took = ms(performance.now() - ran);
    if (result.stopped !== null) {
      this.terminal.write(result.stopped, "note");
      this.hooks.status(`stopped after ${took}`);
      return null;
    }
    this.terminal.write(`\n[exit ${result.status} after ${took}]\n`, "note");
    this.hooks.status(`built in ${ms(buildMs)}, exit ${result.status} after ${took}`);
    return result.status;
  }

  /**
   * Builds the package's tests and runs them; resolves the report's
   * `{ results, text, passed, failed }`, or null when they did not build.
   */
  async test(filter = "") {
    this.stop();
    this.terminal.clear();
    const list = $("panel-tests");
    list.textContent = "";
    this.show(this.mode === "exercise" ? "tests" : "output");
    this.busy(true);
    this.hooks.status("building the tests…");
    const started = performance.now();
    const files = this.editor.files();
    const built = await compiler.ask(
      { op: "test", name: this.editor.name, files, filter },
      compiler.COMPILE_LIMIT_MS,
    );
    const buildMs = performance.now() - started;
    if (built.diagnostics) this.terminal.write(built.diagnostics, built.ok ? "stdout" : "stderr");
    if (!built.ok) {
      if (built.error) this.terminal.write(built.error, "stderr");
      this.offerDeclare(built.declare, files[MANIFEST]);
      this.show("output");
      this.hooks.status(`the tests did not build (${ms(buildMs)})`);
      this.busy(false);
      this.onTests?.(null);
      return null;
    }
    const rows = built.tests.map((test) => {
      const row = document.createElement("li");
      row.className = "test pending";
      row.innerHTML = `<span class="mark" aria-hidden="true"></span><button class="name"></button>`;
      const name = row.querySelector(".name");
      name.textContent = test.name;
      name.title = `${test.module} "${test.name}": show it in the editor`;
      name.onclick = () => this.showTest(test);
      list.append(row);
      return row;
    });
    this.hooks.status(`running ${built.tests.length} tests…`);
    let failures = [];
    let stopped = null;
    if (built.program !== null) {
      const result = await runner.run(
        { tests: built.program },
        {
          output: (text, isError) => this.terminal.write(text, isError ? "stderr" : "stdout"),
          begin: (i) => rows[i]?.classList.replace("pending", "running"),
          end: (i, failure) => {
            const row = rows[i];
            if (!row) return;
            const test = built.tests[i];
            const failed = test.shouldPanic
              ? failure === null || !failure.startsWith("panicked at ")
              : failure !== null;
            row.classList.remove("running", "pending");
            row.classList.add(failed ? "failed" : "passed");
            if (failed) {
              const details = document.createElement("pre");
              details.className = "failure";
              details.textContent = failure ?? built.noPanic;
              row.append(details);
            }
          },
        },
      );
      stopped = result.stopped;
      failures = result.failures ?? [];
    }
    this.busy(false);
    const done = report(built, failures);
    this.terminal.write(done.text, done.failed > 0 ? "stderr" : "stdout");
    if (stopped !== null) this.terminal.write(stopped, "note");
    for (const row of rows)
      if (row.classList.contains("pending") || row.classList.contains("running")) {
        row.classList.remove("pending", "running");
        row.classList.add("failed");
      }
    this.hooks.status(`${done.passed} passed, ${done.failed} failed (built in ${ms(buildMs)})`);
    this.onTests?.(stopped === null ? done : null);
    return done;
  }

  /**
   * Shows the test block of `test`, `{ module, name }`, in the editor. A
   * doc example shows the start of its module.
   */
  showTest(test) {
    const file = moduleFile(this.editor.name, test.module);
    const text = this.editor.files()[file];
    if (text === undefined) return;
    const quoted = JSON.stringify(test.name);
    const lines = text.split("\n");
    const at = lines.findIndex((line) => /^\s*test\s/.test(line) && line.includes(quoted));
    if (at < 0) {
      this.editor.goTo(file, 1, 1);
      return;
    }
    this.editor.goTo(file, at + 1, lines[at].indexOf("test") + 1);
  }

  stop() {
    runner.stop();
    if (compiler.isCompiling()) compiler.restart("stopped, and the compiler was restarted\n");
    this.busy(false);
  }

  async formatAll() {
    const files = this.editor.files();
    for (const [name, text] of Object.entries(files)) {
      if (!name.endsWith(".cheby") || this.editor.readOnly.has(name)) continue;
      const reply = await compiler.ask({ op: "format", source: text });
      if (reply.text !== undefined && reply.text !== text) this.editor.replace(name, reply.text);
      if (reply.error !== undefined && name === this.editor.current) {
        this.hooks.status(`${name} has a syntax error, so it was not formatted`);
      }
    }
  }

  download() {
    const name = this.editor.name;
    const files = {};
    for (const [file, text] of Object.entries(this.editor.files()))
      files[file === MANIFEST ? `${name}/${file}` : `${name}/src/${file}`] = text;
    download(zip(files), `${name}.zip`);
  }
}

/**
 * The file under src/ of the module `module` of the package `name`:
 * `garden` is main.cheby and `garden::shapes::circle` shapes/circle.cheby.
 */
const moduleFile = (name, module) => {
  const path = module.split("::");
  if (path[0] === name) path.shift();
  return path.length === 0 ? "main.cheby" : `${path.join("/")}.cheby`;
};

const ms = (t) => (t >= 1000 ? `${(t / 1000).toFixed(1)} s` : `${t.toFixed(0)} ms`);
const commented = (text) =>
  text
    .split("\n")
    .map((line) => `// ${line}`)
    .join("\n");

/** The arguments, one per line, and the environment, NAME=value per line. */
const args = () =>
  $("args")
    .value.split("\n")
    .filter((line) => line !== "");
const env = () => {
  const out = {};
  for (const line of $("env").value.split("\n")) {
    const at = line.indexOf("=");
    if (at > 0) out[line.slice(0, at)] = line.slice(at + 1);
  }
  return out;
};

/**
 * The package's own part of a bundle: its modules and their foreign files,
 * whose sections the linker heads with a comment naming the file; the
 * runtime's and std's come first and are long. All of it when there is no
 * such section.
 */
function ownCode(program, name) {
  const sections = program.split(/^(?=\/\/ [\w./-]+$)/m);
  const own = sections.filter(
    (section) => section.startsWith(`// ${name}/`) || section.startsWith("// src/"),
  );
  if (own.length === 0) return program;
  return `// The package's own code. The runtime and std, ${sections.length - own.length} sections, are left out.\n\n${own.join("")}`;
}
