// Cheby's highlighting from tree-sitter-cheby (D-2449): its grammar, built to
// WebAssembly, runs in web-tree-sitter, and its highlights.scm, the query that
// editors use, names each token. The editor keeps a tree that follows its
// edits; code in lessons and documentation is highlighted once.
//
// The query's later patterns take precedence over earlier ones, as in the
// editors that read it, so of the captures of one node the last one counts.

import { RangeSetBuilder, StateEffect } from "@codemirror/state";
import { Decoration, ViewPlugin } from "@codemirror/view";
import { Language, Parser, Query } from "web-tree-sitter";
import highlights from "../../tree-sitter-cheby/queries/highlights.scm";

const asset = (name) => new URL(`./${name}`, import.meta.url).href;

/** The parser and the query, once both have loaded. */
export const ready = (async () => {
  await Parser.init({ locateFile: () => asset("web-tree-sitter.wasm") });
  const language = await Language.load(asset("tree-sitter-cheby.wasm"));
  const parser = new Parser();
  parser.setLanguage(language);
  return { parser, query: new Query(language, highlights) };
})();

let loaded = null;
ready.then((it) => (loaded = it));

/** The CSS class of a capture, such as `ts-function-builtin`. */
const classOf = (name) => `ts-${name.replaceAll(".", "-")}`;

/**
 * The tokens of `tree` between `from` and `to`: each `[from, to, class]`, in
 * order, without overlaps. An inner node's token wins over its parent's.
 */
function tokens(query, tree, from, to) {
  const best = new Map();
  for (const { name, node, patternIndex } of query.captures(tree.rootNode, {
    startIndex: from,
    endIndex: to,
  })) {
    const key = `${node.startIndex}:${node.endIndex}`;
    const old = best.get(key);
    if (old === undefined || patternIndex >= old.patternIndex) {
      best.set(key, { from: node.startIndex, to: node.endIndex, name, patternIndex });
    }
  }
  // Paint the outer ones first, so that inner ones overwrite them.
  const spans = [...best.values()].sort((a, b) => a.from - b.from || b.to - a.to);
  const out = [];
  const paint = (from, to, name) => {
    if (from >= to) return;
    // Cut what is already there around the new span.
    const kept = [];
    for (const [f, t, n] of out) {
      if (t <= from || f >= to) kept.push([f, t, n]);
      else {
        if (f < from) kept.push([f, from, n]);
        if (t > to) kept.push([to, t, n]);
      }
    }
    kept.push([from, to, name]);
    kept.sort((a, b) => a[0] - b[0]);
    out.length = 0;
    out.push(...kept);
  };
  for (const span of spans) paint(span.from, span.to, classOf(span.name));
  return out;
}

/** HTML of `text` with its tokens in spans, or null before the parser loads. */
export function highlightHTML(text) {
  if (loaded === null) return null;
  const tree = loaded.parser.parse(text);
  const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  let html = "";
  let at = 0;
  for (const [from, to, name] of tokens(loaded.query, tree, 0, text.length)) {
    html += escape(text.slice(at, from));
    html += `<span class="${name}">${escape(text.slice(from, to))}</span>`;
    at = to;
  }
  tree.delete();
  return html + escape(text.slice(at));
}

/** Highlights every `code.language-cheby` under `root`, once the parser loads. */
export async function highlightAll(root) {
  await ready;
  for (const code of root.querySelectorAll("code.language-cheby:not([data-highlighted])")) {
    const html = highlightHTML(code.textContent);
    if (html !== null) {
      code.innerHTML = html;
      code.dataset.highlighted = "";
    }
  }
}

const loadedEffect = StateEffect.define();

/** The editor extension: decorations from a tree that follows the document. */
export const treeSitterHighlighting = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.tree = null;
      this.decorations = Decoration.none;
      if (loaded === null) {
        ready.then(() => view.dispatch({ effects: loadedEffect.of(null) }));
      } else {
        this.parse(view, null);
      }
    }

    update(update) {
      const reloaded = update.transactions.some((tr) => tr.effects.some((e) => e.is(loadedEffect)));
      if (loaded === null) return;
      if (update.docChanged && this.tree !== null) {
        update.changes.iterChanges((fromA, toA, fromB, toB) => {
          const start = position(update.startState.doc, fromA);
          this.tree.edit({
            startIndex: fromA,
            oldEndIndex: toA,
            newEndIndex: toB,
            startPosition: start,
            oldEndPosition: position(update.startState.doc, toA),
            newEndPosition: position(update.state.doc, toB),
          });
        });
        this.parse(update.view, this.tree);
      } else if (reloaded || this.tree === null) {
        this.parse(update.view, null);
      } else if (update.viewportChanged) {
        this.decorate(update.view);
      }
    }

    parse(view, old) {
      const tree = loaded.parser.parse(view.state.doc.toString(), old ?? undefined);
      this.tree?.delete();
      this.tree = tree;
      this.decorate(view);
    }

    decorate(view) {
      const builder = new RangeSetBuilder();
      for (const { from, to } of view.visibleRanges) {
        for (const [f, t, name] of tokens(loaded.query, this.tree, from, to)) {
          builder.add(f, t, Decoration.mark({ class: name }));
        }
      }
      this.decorations = builder.finish();
    }

    destroy() {
      this.tree?.delete();
    }
  },
  { decorations: (plugin) => plugin.decorations },
);

/** tree-sitter's row and column of `offset` in `doc`, in UTF-16 units as the parser counts. */
function position(doc, offset) {
  const line = doc.lineAt(offset);
  return { row: line.number - 1, column: offset - line.from };
}
