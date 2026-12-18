// The playground: a package to experiment with, the examples of the
// language's conformance suite, share links and autosave.
//
// What it shows first: the package of a share link, else the one saved in
// this browser, else the first example.

import { decode, encode } from "./share.mjs";

const $ = (id) => document.getElementById(id);
const SAVED = "cheby.playground";

const WELCOME = `//! Welcome to the Cheby playground.
//!
//! Edit this program and press Run, or Ctrl+Enter. Hover a name to see its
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
    const select = $("examples");
    select.append(new Option("Examples…", ""));
    for (const [i, example] of examples.entries()) {
      select.append(new Option(title(example.name), String(i)));
    }
    select.onchange = () => {
      if (select.value === "") return;
      this.loadExample(Number(select.value));
      select.value = "";
    };
    $("share").onclick = () => this.share();
    $("new").onclick = () => {
      if (confirm("Start over with an empty program? Your current one is replaced."))
        this.loadState(welcome());
    };
  }

  /** Shows the playground, with the package of `payload` if there is one. */
  async enter(slot, payload) {
    this.workbench.place(slot, "play");
    let state = payload ? await decode(payload) : null;
    if (payload && state === null)
      this.hooks.status("the link holds no program that this page can read");
    if (state !== null) {
      this.loadState(state);
      return;
    }
    if (this.loaded && this.workbench.editor.name === this.current?.package) {
      // Back from an exercise: the playground's package again.
      this.loadState(this.current);
      return;
    }
    this.loadState(saved() ?? welcome());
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

  loadState(state) {
    this.loaded = true;
    this.current = state;
    this.workbench.editor.load(validName(state.package), state.files, { first: "main.cheby" });
    $("stdin").value = state.stdin ?? "";
    $("args").value = state.args ?? "";
    $("env").value = state.env ?? "";
    this.workbench.program = null;
    this.workbench.terminal.clear();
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
      this.hooks.status("the link to this program is copied");
    } catch {
      this.hooks.status("the link to this program is in the address bar");
    }
  }
}

const welcome = () => ({ package: "playground", files: { "main.cheby": WELCOME } });

function saved() {
  try {
    const state = JSON.parse(localStorage.getItem(SAVED) ?? "null");
    return state && typeof state.files?.["main.cheby"] === "string" ? state : null;
  } catch {
    return null;
  }
}

/** A package name the compiler takes (D-008): lowercase, digits and _. */
const validName = (name) =>
  typeof name === "string" && /^[a-z][a-z0-9_]*$/.test(name) ? name : "playground";

/** "012_shapes" as "12 · shapes". */
const title = (name) => {
  const m = /^0*(\d+)_(.*)$/.exec(name);
  return m ? `${m[1]} · ${m[2].replaceAll("_", " ")}` : name;
};
