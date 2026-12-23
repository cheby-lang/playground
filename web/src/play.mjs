// The playground: a package to experiment with, the examples of the
// language's conformance suite, share links and autosave.
//
// What it shows first: the package of a share link, else the one saved in
// this browser, else the welcome program. Loading another package over one
// the reader has edited asks first.

import * as compiler from "./compiler.mjs";
import { keys } from "./keys.mjs";
import { MANIFEST, newManifest } from "./manifest.mjs";
import { decode, encode } from "./share.mjs";

const $ = (id) => document.getElementById(id);
const SAVED = "cheby.playground";

const WELCOME = `//! Welcome to the Cheby playground.
//!
//! Edit this program and press Run, or ${keys("Ctrl+Enter")}. Hover a name to see its
//! type and documentation, and press F12 to go to its definition. The
//! examples above show more of the language, and Learn teaches it.

import std::io
import std::list

type Planet {
  name: String,
  moons: Int,
}

fn main() {
  let planets = [
    Planet { name: "Mercury", moons: 0 },
    Planet { name: "Earth", moons: 1 },
    Planet { name: "Mars", moons: 2 },
    Planet { name: "Jupiter", moons: 95 },
  ]
  let moons = list::fold(planets, 0, fn(total, planet) { total + planet.moons })
  io::println("The planets have {moons} moons:")
  list::each(planets, fn(planet) { io::println("  {planet.name}: {planet.moons}") })
}
`;

export class Playground {
  constructor(workbench, examples, hooks) {
    this.workbench = workbench;
    this.examples = examples;
    this.hooks = hooks;
    this.loaded = false;
    this.saveTimer = null;
    // The package as it was loaded, to tell whether the reader has edited it.
    this.pristine = null;
    const select = $("examples");
    select.append(new Option("Examples…", ""), new Option("Welcome: the planets", "welcome"));
    for (const [i, example] of examples.entries()) {
      select.append(new Option(title(example.name), String(i)));
    }
    select.onchange = () => {
      const value = select.value;
      select.value = "";
      if (value === "" || !this.mayReplace()) return;
      if (value === "welcome") this.loadWelcome();
      else this.loadExample(Number(value));
    };
    $("share").onclick = () => this.share();
    $("new").onclick = () => {
      if (this.mayReplace()) this.loadWelcome();
    };
  }

  /**
   * Whether the editor holds work that loading another package would lose:
   * changes to the package loaded, or a package that is not the welcome
   * program or an example, such as the one saved in this browser.
   */
  edited() {
    const files = this.workbench.editor.files();
    if (this.pristine !== null) return !sameFiles(files, this.pristine);
    return ![welcome(), ...this.examples].some((stock) => sameFiles(files, stock.files));
  }

  /** Asks before replacing a package the reader has edited; true to go on. */
  mayReplace() {
    return !this.edited() || confirm("Replace your program? Your changes to it will be lost.");
  }

  /** Shows the playground, with the package of `payload` if there is one. */
  async enter(slot, payload) {
    this.workbench.place(slot, "play");
    let state = payload ? complete(await decode(payload)) : null;
    if (payload && state === null)
      this.hooks.status("this link holds no program that the page can read");
    if (state !== null) {
      // The link replaces the program saved in this browser once loaded:
      // ask first, unless that is the welcome program or the same one.
      const mine = saved();
      const keep =
        mine !== null &&
        !sameFiles(mine.files, welcome().files) &&
        !sameFiles(mine.files, state.files) &&
        !confirm("Open the shared program? It will replace the program saved in this browser.");
      if (!keep) {
        this.loadState(state);
        this.save();
        return;
      }
      this.hooks.status("kept your program; the shared one was not opened");
    }
    if (this.loaded && this.workbench.editor.name === this.current?.package) {
      // Back from an exercise: the playground's package again.
      this.loadState(this.current, false);
      return;
    }
    const mine = saved();
    this.loadState(mine ?? welcome(), mine === null);
  }

  /** The package and its input, as saved and shared. */
  state() {
    return {
      package: this.workbench.editor.name,
      files: this.workbench.editor.files(),
      stdin: $("stdin").value,
      args: $("args").value,
      env: $("env").value,
    };
  }

  /** Loads `state`; `pristine` when it is not the reader's own work. */
  loadState(state, pristine = true) {
    this.loaded = true;
    this.current = state;
    this.pristine = pristine ? { ...state.files } : null;
    this.workbench.editor.load(validName(state.package), state.files, { first: "main.cheby" });
    if (state.bare) this.declareAll();
    $("stdin").value = state.stdin ?? "";
    $("args").value = state.args ?? "";
    $("env").value = state.env ?? "";
    this.workbench.program = null;
    this.workbench.terminal.clear();
  }

  /**
   * Declares every capability that the package names, for a package from
   * before the page had a manifest: it compiled then, so it must now.
   */
  async declareAll() {
    const { editor } = this.workbench;
    const files = editor.files();
    const reply = await compiler.ask(
      { op: "check", name: editor.name, files },
      compiler.COMPILE_LIMIT_MS,
    );
    // Not when the reader has gone on to another package or edited this one's.
    if (!reply.declare || !sameFiles(files, editor.files())) return;
    if (this.pristine !== null) this.pristine[MANIFEST] = reply.declare.manifest;
    editor.replace(MANIFEST, reply.declare.manifest);
    this.hooks.status(`${MANIFEST} now declares what this program needs`);
  }

  loadWelcome() {
    this.loadState(welcome());
    this.save();
    this.hooks.status("loaded the welcome program");
  }

  loadExample(index) {
    const example = this.examples[index];
    this.loadState(example);
    this.save();
    this.hooks.status(`loaded ${title(example.name)}`);
  }

  /** Saves the package in this browser, a moment after the last edit. */
  changed() {
    if (this.workbench.mode !== "play") return;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.save(), 500);
  }

  save() {
    if (this.workbench.mode !== "play") return;
    this.current = this.state();
    try {
      localStorage.setItem(SAVED, JSON.stringify(this.current));
    } catch {
      // Storage may be full or off; the page works without it.
    }
  }

  async share() {
    const payload = await encode(this.state());
    const url = `${location.origin}${location.pathname}#/play/${payload}`;
    history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url);
      this.hooks.status("link copied");
    } catch {
      this.hooks.status("the link is in the address bar: copy it from there");
    }
  }
}

const welcome = () => ({
  package: "playground",
  files: { "main.cheby": WELCOME, [MANIFEST]: newManifest("playground") },
});

/**
 * `state` with a manifest. One saved or shared before the page showed
 * cheby.toml has none, which `bare` says.
 */
function complete(state) {
  if (state === null || typeof state.files[MANIFEST] === "string") return state;
  const manifest = newManifest(validName(state.package));
  return { ...state, files: { ...state.files, [MANIFEST]: manifest }, bare: true };
}

function saved() {
  try {
    const state = JSON.parse(localStorage.getItem(SAVED) ?? "null");
    return state && typeof state.files?.["main.cheby"] === "string" ? complete(state) : null;
  } catch {
    return null;
  }
}

/** Whether two packages' files are the same. */
const sameFiles = (a, b) => {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name]);
};

/** A package name the compiler takes (D-008): lowercase, digits and _. */
const validName = (name) =>
  typeof name === "string" && /^[a-z][a-z0-9_]*$/.test(name) ? name : "playground";

/** "012_shapes" as "12 · shapes". */
const title = (name) => {
  const m = /^0*(\d+)_(.*)$/.exec(name);
  return m ? `${m[1]} · ${m[2].replaceAll("_", " ")}` : name;
};
