// The site: Learn, the track of exercises; Playground; and Docs, the
// standard library's documentation. One compiler worker serves them all, and
// one workbench, the editor and its panels, moves between Learn and
// Playground.
//
// Routes are fragments: #/learn, #/learn/<exercise>, #/play, #/play/<shared
// package>, #/docs and #/docs/<name>.

import * as compiler from "./compiler.mjs";
import { Docs } from "./docs.mjs";
import { labelShortcuts } from "./keys.mjs";
import { Learn } from "./learn.mjs";
import { Playground } from "./play.mjs";
import { Workbench } from "./workbench.mjs";

const $ = (id) => document.getElementById(id);
labelShortcuts(document);
const status = (text) => {
  $("status").textContent = text;
};

// The theme: the reader's choice, else the system's.
const THEME = "cheby.theme";
const prefersDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () =>
  (localStorage.getItem(THEME) ?? (prefersDark.matches ? "dark" : "light")) === "dark";
const applyTheme = () => {
  const dark = isDark();
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme").setAttribute("aria-pressed", String(dark));
  workbench.setDark(dark);
};

let learn = null;
let playground = null;
/** The language server's state in the header; when it failed, a click retries. */
const LSP_TITLES = {
  connecting: "The language server is starting. It gives hover, completion and errors as you type",
  ready: "The language server is ready: hover a name, press F12 to go to its definition",
  failed: "The language server did not start. Click to try again",
};
const lspState = (state) => {
  const button = $("lsp");
  button.dataset.state = state;
  button.title = LSP_TITLES[state];
  button.setAttribute("aria-disabled", String(state !== "failed"));
  button.querySelector(".label").textContent =
    state === "failed" ? "language server: retry" : "language server";
};

const workbench = new Workbench({
  status,
  lsp: lspState,
  change: () => {
    playground?.changed();
    learn?.changed();
  },
});

$("lsp").onclick = () => {
  if ($("lsp").dataset.state === "failed") workbench.editor.reconnect();
};
$("theme").onclick = () => {
  localStorage.setItem(THEME, isDark() ? "light" : "dark");
  applyTheme();
};
prefersDark.addEventListener("change", applyTheme);
applyTheme();

const examples = await (await fetch(new URL("./examples.json", import.meta.url))).json();
learn = new Learn(workbench, { status });
playground = new Playground(workbench, examples, { status });
const docs = new Docs(workbench);

/** Shows the view of the current fragment. */
async function route() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [view, ...rest] = hash.split("/");
  const arg = decodeURIComponent(rest.join("/"));
  const name = ["learn", "play", "docs"].includes(view) ? view : "learn";
  if (workbench.mode === "play" && name !== "play") playground.save();
  if (workbench.mode === "exercise") learn.save();
  for (const section of document.querySelectorAll("main > .view")) section.hidden = true;
  for (const link of document.querySelectorAll("header nav a")) {
    link.classList.toggle("current", link.dataset.view === name);
  }
  if (name === "play") {
    $("play").hidden = false;
    document.title = "Playground · Cheby";
    await playground.enter($("play-slot"), arg || null);
    // A shared link is the reader's own copy once loaded.
    if (arg) history.replaceState(null, "", "#/play");
  } else if (name === "docs") {
    $("docs").hidden = false;
    document.title = "Docs · Cheby";
    await docs.enter(arg);
  } else if (arg) {
    $("exercise").hidden = false;
    await learn.enter(arg, $("exercise-slot"));
  } else {
    $("learn").hidden = false;
    document.title = "Learn Cheby";
    await learn.overview($("learn"));
  }
}

status("loading the compiler…");
const started = performance.now();
compiler.start().then((reply) => {
  status(
    reply.ok
      ? `compiler ready in ${((performance.now() - started) / 1000).toFixed(1)} s`
      : reply.error,
  );
});
workbench.connect();
addEventListener("hashchange", route);
await route();

// For the browser tests.
globalThis.site = { workbench, playground, learn, docs, examples, compiler, route };
