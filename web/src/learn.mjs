// The learning track: its overview, with each exercise's progress, and an
// exercise: its lesson, instructions and hints beside the workbench, whose
// Run tests runs the exercise's `test` blocks (D-2457).
//
// The track is `track.json`, which build.mjs makes from track/. Progress and
// each exercise's code stay in this browser.

import { render } from "./markdown.mjs";
import { highlightAll } from "./highlight.mjs";
import { MANIFEST, capabilitiesOf } from "./manifest.mjs";

const $ = (id) => document.getElementById(id);
const PROGRESS = "cheby.progress";
const CODE = (slug) => `cheby.exercise.${slug}`;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The page works without storage.
  }
};

export class Learn {
  constructor(workbench, hooks) {
    this.workbench = workbench;
    this.hooks = hooks;
    this.track = null;
    this.exercise = null;
    this.saveTimer = null;
    this.workbench.onTests = (done) => this.tested(done);
    $("reset").onclick = () => this.reset();
  }

  async load() {
    this.track ??= await (await fetch(new URL("./track.json", import.meta.url))).json();
    return this.track;
  }

  progress() {
    return read(PROGRESS, {});
  }

  mark(slug, state) {
    const progress = this.progress();
    if (progress[slug] === "done" && state !== "done") return;
    progress[slug] = state;
    write(PROGRESS, progress);
  }

  /** The exercises in the track's order. */
  order() {
    return this.track.sections.flatMap((section) => section.exercises);
  }

  // The overview

  async overview(root) {
    const track = await this.load();
    const progress = this.progress();
    const all = this.order();
    const done = all.filter((slug) => progress[slug] === "done").length;
    root.textContent = "";
    const hero = document.createElement("div");
    hero.className = "hero";
    render(hero, track.introduction);
    const bar = document.createElement("div");
    bar.className = "progress";
    bar.innerHTML = `<div class="bar"><span style="width: ${(100 * done) / all.length}%"></span></div>
      <span>${done} of ${all.length} exercises done</span>`;
    hero.append(bar);
    const next = all.find((slug) => progress[slug] !== "done");
    if (next !== undefined) {
      const go = document.createElement("a");
      go.className = "button primary";
      go.href = `#/learn/${next}`;
      go.textContent =
        done === 0
          ? `Start with ${track.exercises[next].title}`
          : `Continue: ${track.exercises[next].title}`;
      hero.append(go);
    }
    root.append(hero);
    for (const section of track.sections) {
      const part = document.createElement("section");
      part.className = "track-section";
      const heading = document.createElement("h2");
      heading.textContent = section.title;
      const blurb = document.createElement("p");
      blurb.textContent = section.blurb;
      const cards = document.createElement("ol");
      cards.className = "cards";
      for (const slug of section.exercises) {
        const exercise = track.exercises[slug];
        const card = document.createElement("li");
        const state = progress[slug] ?? "new";
        card.className = `card ${exercise.kind} ${state}`;
        card.innerHTML = `<a href="#/learn/${slug}">
          <span class="state" aria-label="${state}"></span>
          <strong></strong><span class="kind"></span><p></p></a>`;
        card.querySelector("strong").textContent = exercise.title;
        card.querySelector(".kind").textContent =
          exercise.kind === "concept" ? exercise.concepts.join(", ") : "practice";
        card.querySelector("p").textContent = exercise.blurb;
        cards.append(card);
      }
      part.append(heading, blurb, cards);
      root.append(part);
    }
  }

  // An exercise

  async enter(slug, slot) {
    const track = await this.load();
    const exercise = track.exercises[slug];
    if (!exercise) {
      location.hash = "#/learn";
      return;
    }
    this.save();
    this.exercise = exercise;
    this.workbench.place(slot, "exercise");
    const saved = read(CODE(slug), {});
    const files = { ...exercise.files };
    for (const name of exercise.editable)
      if (typeof saved[name] === "string") files[name] = saved[name];
    // The manifest has a tab when the exercise is about it: the learner edits
    // it, or it declares a capability.
    const edits = exercise.editable.includes(MANIFEST);
    const shown = edits || capabilitiesOf(files[MANIFEST]).length > 0;
    this.workbench.editor.load(exercise.package, files, {
      readOnly: edits ? exercise.tests : [...exercise.tests, MANIFEST],
      hidden: shown ? [] : [MANIFEST],
      first: exercise.editable[0],
      canAddFiles: false,
    });
    this.workbench.program = null;
    this.workbench.terminal.clear();
    $("panel-tests").textContent = "";
    this.workbench.show("tests");
    if (this.progress()[slug] === undefined) this.mark(slug, "started");
    this.renderLesson(exercise.kind === "concept" ? "introduction" : "instructions");
    document.title = `${exercise.title} · Learn Cheby`;
  }

  renderLesson(tab) {
    const exercise = this.exercise;
    const tabs = [
      ...(exercise.kind === "concept" ? [["introduction", "Lesson"]] : []),
      ["instructions", "Instructions"],
      ["hints", "Hints"],
      ["solution", "Solution"],
    ];
    const nav = $("lesson-tabs");
    nav.textContent = "";
    for (const [name, label] of tabs) {
      const button = document.createElement("button");
      button.textContent = label;
      button.className = name === tab ? "current" : "";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(name === tab));
      button.onclick = () => this.renderLesson(name);
      nav.append(button);
    }
    const body = $("lesson-body");
    body.scrollTop = 0;
    const header = document.createElement("header");
    header.className = "lesson-head";
    header.innerHTML = `<a href="#/learn" class="back">← All exercises</a><h1></h1>
      <span class="badge"></span><span class="difficulty" title="difficulty"></span>`;
    header.querySelector("h1").textContent = exercise.title;
    header.querySelector(".badge").textContent =
      exercise.kind === "concept" ? `Concept: ${exercise.concepts.join(", ")}` : "Practice";
    header.querySelector(".difficulty").textContent =
      "●".repeat(exercise.difficulty) + "○".repeat(5 - exercise.difficulty);
    const content = document.createElement("div");
    content.className = "markdown";
    if (tab === "hints") {
      this.renderHints(content);
    } else if (tab === "solution") {
      this.renderSolution(content);
    } else {
      // The header already names the exercise.
      render(content, exercise[tab].replace(/^# .*\n+/, ""));
    }
    const footer = this.footer();
    body.textContent = "";
    body.append(header, content, footer);
  }

  renderHints(root) {
    const sections = this.exercise.hints.split(/^## /m);
    const intro = sections
      .shift()
      .replace(/^# .*$/m, "")
      .trim();
    if (intro) render(root.appendChild(document.createElement("div")), intro);
    for (const section of sections) {
      const [title, ...rest] = section.split("\n");
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = title;
      const content = document.createElement("div");
      render(content, rest.join("\n"));
      details.append(summary, content);
      root.append(details);
    }
  }

  renderSolution(root) {
    const exercise = this.exercise;
    const reveal = () => {
      root.textContent = "";
      const note = document.createElement("p");
      note.textContent =
        "One way to solve it. Yours may differ and be just as good: the tests are what count.";
      root.append(note);
      for (const [name, text] of Object.entries(exercise.solution)) {
        const heading = document.createElement("h3");
        heading.textContent = name;
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        const language = name.endsWith(".cheby") ? "cheby" : name === MANIFEST ? "toml" : "js";
        code.className = `language-${language}`;
        code.textContent = text;
        pre.append(code);
        root.append(heading, pre);
      }
      highlightAll(root);
    };
    if (this.progress()[exercise.slug] === "done" || this.revealed === exercise.slug) {
      reveal();
      return;
    }
    const ask = document.createElement("div");
    ask.className = "reveal";
    ask.innerHTML = `<p>Try the hints first: you learn most by working it out yourself. Still stuck?</p>`;
    const button = document.createElement("button");
    button.textContent = "Show a solution";
    button.onclick = () => {
      this.revealed = exercise.slug;
      reveal();
    };
    ask.append(button);
    root.append(ask);
  }

  footer() {
    const footer = document.createElement("footer");
    footer.className = "lesson-foot";
    const order = this.order();
    const at = order.indexOf(this.exercise.slug);
    const link = (slug, text) => {
      const a = document.createElement("a");
      a.href = `#/learn/${slug}`;
      a.textContent = text;
      return a;
    };
    if (at > 0)
      footer.append(link(order[at - 1], `← ${this.track.exercises[order[at - 1]].title}`));
    if (at < order.length - 1)
      footer.append(link(order[at + 1], `${this.track.exercises[order[at + 1]].title} →`));
    return footer;
  }

  /** Starts the exercise over with its starting code, once the learner agrees. */
  reset() {
    if (this.workbench.mode !== "exercise" || this.exercise === null) return;
    if (!confirm("Start this exercise over? The starting code will replace your code.")) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    write(CODE(this.exercise.slug), {});
    this.enter(this.exercise.slug, this.workbench.root.parentElement);
  }

  /** Saves the exercise's code in this browser, a moment after the last edit. */
  changed() {
    if (this.workbench.mode !== "exercise" || this.exercise === null) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.save(), 400);
  }

  /**
   * Saves the code of the exercise in the editor now, if an edit is waiting
   * to be saved. The page calls it before the editor shows another package,
   * so the timer never saves one exercise's code as another's.
   */
  save() {
    if (this.saveTimer === null) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const exercise = this.exercise;
    if (this.workbench.mode !== "exercise" || exercise === null) return;
    if (this.workbench.editor.name !== exercise.package) return;
    const files = this.workbench.editor.files();
    write(CODE(exercise.slug), Object.fromEntries(exercise.editable.map((n) => [n, files[n]])));
  }

  /** After a run of the tests: progress, and a word on how it went by task. */
  tested(done) {
    if (this.workbench.mode !== "exercise" || this.exercise === null) return;
    const panel = $("panel-tests");
    const summary = document.createElement("div");
    summary.className = "test-summary";
    if (done === null) {
      summary.textContent = "The tests stopped before they finished. See Output.";
      panel.prepend(summary);
      return;
    }
    // The examples of doc comments are named `doc` or `doc <item>`, and the
    // exercise's own tests `<task>. <what it checks>`.
    const isDoc = (one) => one.name === "doc" || one.name.startsWith("doc ");
    const own = done.results.filter((one) => !isDoc(one));
    const docs = done.results.filter(isDoc);
    const total = done.results.length;
    const marks = new Map();
    for (const one of own) {
      const task = /^(\d+)\./.exec(one.name)?.[1];
      const label = task === undefined ? "Other tests" : `Task ${task}`;
      marks.set(label, (marks.get(label) ?? true) && one.failure === null);
    }
    if (docs.length > 0)
      marks.set(
        "Doc examples",
        docs.every((one) => one.failure === null),
      );
    if (done.failed === 0 && own.length > 0) {
      this.mark(this.exercise.slug, "done");
      const order = this.order();
      const next = order[order.indexOf(this.exercise.slug) + 1];
      summary.className = "test-summary passed";
      summary.innerHTML = `<strong>All ${done.passed} tests pass. Well done!</strong>`;
      if (next !== undefined) {
        const a = document.createElement("a");
        a.className = "button primary";
        a.href = `#/learn/${next}`;
        a.textContent = `Next: ${this.track.exercises[next].title} →`;
        summary.append(" ", a);
      }
    } else if (this.exercise.kind === "concept") {
      summary.className = "test-summary failed";
      const list = [...marks].map(
        ([label, ok]) => `<span class="${ok ? "ok" : "no"}">${label} ${ok ? "✓" : "✗"}</span>`,
      );
      summary.innerHTML = `${done.passed} of ${total} tests pass. ${list.join(" ")}`;
    } else {
      summary.className = "test-summary failed";
      summary.textContent = `${done.passed} of ${total} tests pass.`;
    }
    panel.prepend(summary);
  }
}
