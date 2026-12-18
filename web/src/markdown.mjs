// Markdown of lessons, instructions, hints and documentation, with Cheby's
// code highlighted by tree-sitter (highlight.mjs).

import { Marked } from "marked";
import { highlightAll } from "./highlight.mjs";

const marked = new Marked({ gfm: true });

/** Renders `text` into `root`, and gives `root`. */
export function render(root, text) {
  root.innerHTML = marked.parse(text);
  // Code in fences without a language is Cheby too.
  for (const code of root.querySelectorAll("pre > code:not([class])")) {
    code.className = "language-cheby";
  }
  for (const a of root.querySelectorAll("a[href^='http']")) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  highlightAll(root);
  return root;
}
