// The editor of a package: one CodeMirror view, a tab for each module under
// src/ and their foreign JS files (D-2456) and one for cheby.toml (D-3010),
// and the language server, which
// sees the module that the view shows through the client and the others in
// the worker's /work.
//
// The server evaluates no constant (D-2458): after an edit, the page runs
// `check`, which does, and draws the errors of constants under their names.

import { Compartment, EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, hoverTooltip, keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { LSPClient, LSPPlugin, Workspace, languageServerExtensions } from "@codemirror/lsp-client";
import { basicSetup } from "codemirror";
import * as compiler from "./compiler.mjs";
import { highlightAll, treeSitterHighlighting } from "./highlight.mjs";
import { MANIFEST, nameOf } from "./manifest.mjs";
import { chebyLanguageData, theme } from "./theme.mjs";
import { toml } from "./toml.mjs";

const ROOT = "file:///work/src/";
const MANIFEST_URI = `file:///work/${MANIFEST}`;

/** The URI of the package's file `name`, as the language server knows it. */
const uriOf = (name) => (name === MANIFEST ? MANIFEST_URI : `${ROOT}${name}`);

/**
 * How long the client waits for the language server's answer. The server
 * shares its worker with checks and builds, so an answer can wait for one.
 */
const LSP_TIMEOUT_MS = 15_000;

/** The codes that only the back end reports, which the language server does not. */
const BACK_END = new Set(["E0069", "E0075", "E0076", "E0077", "E0078", "E0081"]);

// The errors of constants, as underlines with their message on hover.

const setConstErrors = StateEffect.define();
const constErrors = StateField.define({
  create: () => ({ decorations: Decoration.none, list: [] }),
  update(value, tr) {
    for (const e of tr.effects) if (e.is(setConstErrors)) return build(tr.state.doc, e.value);
    if (!tr.docChanged) return value;
    return { decorations: value.decorations.map(tr.changes), list: [] };
  },
  provide: (field) => EditorView.decorations.from(field, (value) => value.decorations),
});

/** The decorations of `errors`, each `{ line, column, length, message }`, in `doc`. */
function build(doc, errors) {
  const ranges = [];
  const list = [];
  for (const error of errors) {
    if (error.line > doc.lines) continue;
    const line = doc.line(error.line);
    const from = Math.min(line.to, line.from + codeUnits(line.text, error.column - 1));
    const to = Math.min(line.to, from + Math.max(1, error.length));
    if (to > from) ranges.push(Decoration.mark({ class: "cm-const-error" }).range(from, to));
    list.push({ from, to, message: error.message });
  }
  return { decorations: Decoration.set(ranges, true), list };
}

/** The UTF-16 length of the first `points` code points of `text`. */
const codeUnits = (text, points) => {
  let units = 0;
  for (const ch of text) {
    if (points-- <= 0) break;
    units += ch.length;
  }
  return units;
};

const constErrorTooltip = hoverTooltip((view, pos) => {
  const found = view.state.field(constErrors).list.find((e) => pos >= e.from && pos <= e.to);
  if (!found) return null;
  return {
    pos: found.from,
    end: found.to,
    create: () => {
      const dom = document.createElement("pre");
      dom.className = "cm-const-error-tooltip";
      dom.textContent = found.message;
      return { dom };
    },
  };
});

/** The errors of `check`'s text that only the back end reports, by file under src/. */
export function backEndErrors(text) {
  const byFile = new Map();
  for (const block of text.split(/\n(?=error|warning)/)) {
    const head = /^error\[(E\d{4})\]: (.*)/.exec(block);
    if (!head || !BACK_END.has(head[1])) continue;
    const place = /--> src\/(\S+?):(\d+):(\d+)/.exec(block);
    if (!place) continue;
    const carets = /\|\s*(\^+)/.exec(block.slice(place.index));
    const list = byFile.get(place[1]) ?? [];
    list.push({
      line: Number(place[2]),
      column: Number(place[3]),
      length: carets ? carets[1].length : 1,
      message: block.trimEnd(),
    });
    byFile.set(place[1], list);
  }
  return byFile;
}

// The workspace that the language client sees.

class PageWorkspace extends Workspace {
  constructor(client, editor) {
    super(client);
    this.editor = editor;
    this.files = [];
    this.versions = Object.create(null);
  }

  nextVersion(uri) {
    this.versions[uri] = (this.versions[uri] ?? -1) + 1;
    return this.versions[uri];
  }

  syncFiles() {
    const updates = [];
    for (const file of this.files) {
      const plugin = LSPPlugin.get(file.view);
      if (!plugin) continue;
      const changes = plugin.unsyncedChanges;
      if (!changes.empty) {
        updates.push({ changes, file, prevDoc: file.doc });
        file.doc = file.view.state.doc;
        file.version = this.nextVersion(file.uri);
        plugin.clear();
      }
    }
    return updates;
  }

  openFile(uri, languageId, view) {
    if (this.getFile(uri)) return;
    const file = {
      uri,
      languageId,
      version: this.nextVersion(uri),
      doc: view.state.doc,
      view,
      getView: () => view,
    };
    this.files.push(file);
    this.client.didOpen(file);
  }

  closeFile(uri) {
    const file = this.getFile(uri);
    if (!file) return;
    this.files = this.files.filter((f) => f !== file);
    this.client.didClose(uri);
  }

  // Go to definition in another module opens its tab, and in std a read-only
  // tab with the copy of std's sources that the server wrote.
  async displayFile(uri) {
    if (uri.startsWith("file:///") && !uri.startsWith(ROOT) && /\/std\/[^/].*\.cheby$/.test(uri)) {
      const reply = await compiler.ask({ op: "read", path: decodeURIComponent(uri.slice(7)) });
      if (typeof reply.text !== "string") return null;
      this.editor.openStd(uri, reply.text);
      return this.editor.view;
    }
    if (!uri.startsWith(ROOT) && uri !== MANIFEST_URI) return null;
    const name = uri === MANIFEST_URI ? MANIFEST : decodeURIComponent(uri.slice(ROOT.length));
    if (!this.editor.has(name) || this.editor.hidden.has(name)) return null;
    this.editor.open(name);
    return this.editor.view;
  }
}

/**
 * The editor in `root`, with its tabs in `tabsRoot`. `on` has `change()`,
 * after each edit, `run()`, `test()` and `format()`, the shortcuts, and
 * `lsp(state)`, the language server's state: connecting, ready or failed.
 */
export class PackageEditor {
  constructor(root, tabsRoot, on) {
    this.on = on;
    this.tabsRoot = tabsRoot;
    this.name = "playground";
    this.states = new Map();
    this.readOnly = new Set();
    // Files that have no tab, such as an exercise's manifest.
    this.hidden = new Set();
    // std's modules shown by go to definition: name → URI. They are not the
    // package's files.
    this.std = new Map();
    this.canAddFiles = true;
    this.current = null;
    this.theme = new Compartment();
    this.dark = false;
    this.client = new LSPClient({
      rootUri: "file:///work",
      timeout: LSP_TIMEOUT_MS,
      extensions: languageServerExtensions(),
      workspace: (client) => new PageWorkspace(client, this),
    });
    this.view = new EditorView({ parent: root });
    this.checkTimer = null;
    this.checkVersion = 0;
    // Each connection's number: the answers of an older one are ignored.
    this.connection = 0;
    this.lspState = null;
    compiler.onRestart(() => this.reconnect());
    // The examples in the language server's popups, highlighted as the
    // editor highlights Cheby.
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element && node.querySelector("code")) highlightPopup(node);
        }
      }
    }).observe(this.view.dom, { childList: true, subtree: true });
  }

  /**
   * Connects the language server once the compiler has loaded. Its first
   * request waits for nothing else then, so a slow first download cannot
   * time it out, and the package is in /work before the server first reads
   * it.
   */
  connect() {
    const connection = ++this.connection;
    const current = () => connection === this.connection;
    this.setLsp("connecting");
    compiler.ready.then((reply) => {
      if (!current()) return;
      if (!reply.ok) {
        this.setLsp("failed");
        return;
      }
      this.sync();
      this.client.connect(compiler.transport);
      this.client.initializing.then(
        () => current() && this.setLsp("ready"),
        () => current() && this.setLsp("failed"),
      );
    });
  }

  /** Connects the language server again, as after the compiler restarts. */
  reconnect() {
    if (this.client.connected) this.client.disconnect();
    this.connect();
  }

  setLsp(state) {
    this.lspState = state;
    this.on.lsp?.(state);
  }

  has(name) {
    return this.states.has(name);
  }

  /** Keeps the shown module's state. */
  save() {
    if (this.current !== null && this.states.has(this.current)) {
      this.states.set(this.current, this.view.state);
    }
  }

  /** The text of every file: the modules by name under src/, and the manifest. */
  files() {
    this.save();
    const out = {};
    for (const [name, state] of this.states) {
      if (!this.std.has(name)) out[name] = state.doc.toString();
    }
    return out;
  }

  /** Writes the package to the compiler's /work, for the language server. */
  sync() {
    compiler.sync(this.name, this.files());
  }

  stateFor(name, text, uri = uriOf(name)) {
    const cheby = name.endsWith(".cheby");
    const readOnly = this.readOnly.has(name);
    return EditorState.create({
      doc: text,
      extensions: [
        keymap.of([
          { key: "Mod-Enter", run: () => (this.on.run?.(), true) },
          { key: "Mod-Shift-Enter", run: () => (this.on.test?.(), true) },
          { key: "Shift-Alt-f", run: () => (this.on.format?.(), true) },
          { key: "Mod-s", run: () => (this.on.format?.(), true) },
          indentWithTab,
        ]),
        basicSetup,
        this.theme.of(theme(this.dark)),
        EditorState.tabSize.of(2),
        EditorView.lineWrapping,
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
        cheby
          ? [
              treeSitterHighlighting,
              chebyLanguageData,
              Prec.high(keymap.of([{ key: "Mod-/", run: toggleLineComments }])),
              constErrors,
              constErrorTooltip,
            ]
          : name === MANIFEST
            ? toml
            : javascript(),
        cheby || name === MANIFEST ? this.client.plugin(uri, cheby ? "cheby" : "toml") : [],
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            if (name === MANIFEST) this.renamed(update.state.doc.toString());
            this.on.change?.();
            this.scheduleCheck();
          }
        }),
      ],
    });
  }

  /** Follows the name in the manifest `text`, when the reader has written another one. */
  renamed(text) {
    const name = nameOf(text);
    if (!this.canAddFiles || name === null || name === this.name) return;
    this.name = name;
    this.renderTabs();
  }

  /**
   * Shows the package `name` with `files`, its manifest and its modules by
   * name under src/. `readOnly` names the files that cannot be edited and
   * `hidden` those without a tab; `first` is shown.
   */
  load(name, files, { readOnly = [], hidden = [], first = null, canAddFiles = true } = {}) {
    this.name = name;
    this.readOnly = new Set(readOnly);
    this.hidden = new Set(hidden);
    this.std = new Map();
    this.canAddFiles = canAddFiles;
    // main.cheby first, then the modules, then their foreign files, then the
    // manifest. One that an exercise asks to edit comes before its tests.
    const rank = (n) => {
      if (n === "main.cheby") return 0;
      if (n === MANIFEST) return canAddFiles || this.readOnly.has(n) ? 4 : 1.5;
      return this.readOnly.has(n) ? 2 : n.endsWith(".cheby") ? 1 : 3;
    };
    const names = Object.keys(files).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    // Leaving the old state closes its file in the language server.
    this.current = null;
    this.view.setState(EditorState.create({ doc: "" }));
    this.states = new Map(names.map((n) => [n, this.stateFor(n, files[n])]));
    this.sync();
    this.current = first !== null && this.states.has(first) ? first : names[0];
    this.view.setState(this.states.get(this.current));
    this.renderTabs();
    this.scheduleCheck();
  }

  /** Shows the file `name`. */
  open(name) {
    if (name === this.current || !this.states.has(name)) return;
    // The language server reads from /work the module that the view stops
    // showing.
    this.sync();
    this.current = name;
    this.view.setState(this.states.get(name));
    this.renderTabs();
  }

  /** Shows `file` with the cursor at `line` and `column`, 1-based code points. */
  goTo(file, line, column) {
    if (!this.states.has(file) || this.hidden.has(file)) return;
    this.open(file);
    const doc = this.view.state.doc;
    const at = doc.line(Math.min(Math.max(1, line), doc.lines));
    const pos = Math.min(at.to, at.from + codeUnits(at.text, column - 1));
    this.view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
    this.view.focus();
  }

  /** Replaces the text of `name`. */
  replace(name, text) {
    this.save();
    if (name === this.current) {
      this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: text } });
    } else if (this.states.has(name)) {
      const state = this.states.get(name);
      this.states.set(
        name,
        state.update({ changes: { from: 0, to: state.doc.length, insert: text } }).state,
      );
      this.sync();
      if (name === MANIFEST) {
        this.renamed(text);
        // The server reads the manifest that no view shows from /work.
        if (this.client.connected) {
          this.client.notification("workspace/didChangeWatchedFiles", {
            changes: [{ uri: MANIFEST_URI, type: 2 }],
          });
        }
      }
      this.on.change?.();
      this.scheduleCheck();
    }
  }

  setDark(dark) {
    this.dark = dark;
    const effects = this.theme.reconfigure(theme(dark));
    this.save();
    for (const [name, state] of this.states) {
      this.states.set(name, state.update({ effects }).state);
    }
    if (this.current !== null) this.view.setState(this.states.get(this.current));
  }

  renderTabs() {
    const tabs = this.tabsRoot;
    tabs.textContent = "";
    const label = document.createElement("span");
    label.className = "package";
    label.title = "the package";
    label.textContent = this.name;
    tabs.append(label);
    for (const name of this.states.keys()) {
      if (this.hidden.has(name)) continue;
      const tab = document.createElement("button");
      tab.className = name === this.current ? "tab current" : "tab";
      tab.textContent = name;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(name === this.current));
      if (this.readOnly.has(name)) {
        tab.classList.add("read-only");
        tab.title = `${name} (read-only)`;
      }
      tab.onclick = () => this.open(name);
      tabs.append(tab);
      if (this.std.has(name) || (this.canAddFiles && name !== "main.cheby" && name !== MANIFEST)) {
        const close = document.createElement("button");
        close.className = "close";
        close.textContent = "×";
        close.title = this.std.has(name) ? `Close ${name}` : `Remove ${name}`;
        close.onclick = () => this.remove(name);
        tabs.append(close);
      }
    }
    if (!this.canAddFiles) return;
    const add = document.createElement("button");
    add.className = "tab add";
    add.textContent = "+";
    add.title = "Add a module, or a foreign JS file such as shapes_ffi.mjs";
    add.onclick = () => this.add();
    tabs.append(add);
  }

  add() {
    const given = prompt(
      "Name the new module, such as shapes. For a foreign JavaScript file, end the name with .mjs, such as shapes_ffi.mjs",
    );
    if (!given) return;
    const foreign = given.endsWith(".mjs");
    const base = given.replace(/\.(cheby|mjs)$/, "");
    if (!/^[a-z][a-z0-9_]*$/.test(base)) {
      alert(
        "A module's name starts with a lowercase letter. After it come only lowercase letters, digits and _",
      );
      return;
    }
    const name = foreign ? `${base}.mjs` : `${base}.cheby`;
    if (!this.states.has(name)) {
      this.states.set(name, this.stateFor(name, foreign ? "" : `//! The module ${base}.\n`));
    }
    this.open(name);
    this.on.change?.();
  }

  /**
   * Shows std's module at `uri`, whose text is `text`, read only in a tab of
   * its own, as `std/<path>.cheby`.
   */
  openStd(uri, text) {
    const name = `std/${decodeURIComponent(uri).split("/std/").pop()}`;
    if (!this.states.has(name)) {
      this.save();
      this.std.set(name, uri);
      this.readOnly.add(name);
      this.states.set(name, this.stateFor(name, text, uri));
    }
    this.open(name);
  }

  remove(name) {
    const std = this.std.has(name);
    if (!std && !confirm(`Remove ${name}?`)) return;
    if (this.current === name)
      this.open(this.has("main.cheby") ? "main.cheby" : [...this.states.keys()][0]);
    this.states.delete(name);
    this.std.delete(name);
    this.readOnly.delete(name);
    if (std) {
      this.renderTabs();
      return;
    }
    this.renderTabs();
    this.sync();
    this.on.change?.();
  }

  // Constants: a check after each pause in typing.

  scheduleCheck() {
    clearTimeout(this.checkTimer);
    this.checkTimer = setTimeout(() => this.checkConstants(), 1200);
  }

  async checkConstants() {
    const version = ++this.checkVersion;
    const reply = await compiler.ask(
      { op: "check", name: this.name, files: this.files() },
      compiler.COMPILE_LIMIT_MS,
    );
    if (version !== this.checkVersion) return;
    this.showConstErrors(backEndErrors(reply.diagnostics ?? ""));
  }

  showConstErrors(byFile) {
    this.save();
    for (const [name, state] of this.states) {
      if (!name.endsWith(".cheby") || this.std.has(name)) continue;
      const effects = setConstErrors.of(byFile.get(name) ?? []);
      if (name === this.current) this.view.dispatch({ effects });
      else this.states.set(name, state.update({ effects }).state);
    }
  }
}

/**
 * Highlights the code of a language server's popup: its examples, which are
 * Cheby, and its signatures. A block that names no language is Cheby too.
 */
function highlightPopup(root) {
  for (const code of root.querySelectorAll("pre > code:not([class])")) {
    code.classList.add("language-cheby");
  }
  highlightAll(root);
}

/** A line that is commented out: `//` not followed by `/` or `!`, which make a doc comment. */
const COMMENTED = /^(\s*)\/\/(?![/!]) ?/;

/**
 * Mod-/ in Cheby: comments the selected lines out with `// `, or, when
 * every one that is not blank already is, uncomments them. A doc comment,
 * `///` or `//!`, counts as code, so it is commented out as `// ///`
 * rather than broken into `/`.
 */
function toggleLineComments(view) {
  const { state } = view;
  if (state.readOnly) return false;
  const lines = new Map();
  for (const range of state.selection.ranges) {
    const first = state.doc.lineAt(range.from).number;
    let last = state.doc.lineAt(range.to).number;
    // A selection that ends at the start of a line leaves that line out.
    if (last > first && range.to === state.doc.line(last).from) last -= 1;
    for (let n = first; n <= last; n++) lines.set(n, state.doc.line(n));
  }
  const code = [...lines.values()].filter((line) => line.text.trim() !== "");
  if (code.length === 0) return false;
  const changes = [];
  if (code.every((line) => COMMENTED.test(line.text))) {
    for (const line of code) {
      const m = COMMENTED.exec(line.text);
      changes.push({ from: line.from + m[1].length, to: line.from + m[0].length });
    }
  } else {
    const indent = Math.min(...code.map((line) => /^\s*/.exec(line.text)[0].length));
    for (const line of code) changes.push({ from: line.from + indent, insert: "// " });
  }
  view.dispatch(state.update({ changes, scrollIntoView: true, userEvent: "comment" }));
  return true;
}
