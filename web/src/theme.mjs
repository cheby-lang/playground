// The editors' theme: Monokai's colours, from the site's CSS variables
// (style.css), so one theme serves the light and the dark mode, and the
// highlighting of the JS and MIR views, which CodeMirror's own parsers make.
// Cheby's highlighting comes from tree-sitter (highlight.mjs) and the same
// variables.

import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const selection = "var(--selection)";

const editorTheme = EditorView.theme({
  "&": {
    color: "var(--text)",
    backgroundColor: "var(--editor-bg)",
    fontSize: "14px",
  },
  // CodeMirror's base theme sets `monospace`, which would win over the
  // site's list of fonts in some browsers.
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.5" },
  ".cm-content": { caretColor: "var(--cursor)" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--cursor)", borderLeftWidth: "2px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
    { backgroundColor: selection },
  ".cm-activeLine": { backgroundColor: "var(--active-line)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--active-line)", color: "var(--text)" },
  ".cm-gutters": {
    backgroundColor: "var(--editor-bg)",
    color: "var(--gutter)",
    border: "none",
    borderRight: "1px solid var(--border)",
  },
  ".cm-foldPlaceholder": {
    backgroundColor: "var(--sunken)",
    border: "1px solid var(--border)",
    color: "var(--muted)",
  },
  ".cm-selectionMatch": { backgroundColor: "var(--selection-match)" },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "var(--selection-match)",
    outline: "1px solid var(--muted)",
  },
  "&.cm-focused .cm-nonmatchingBracket": { color: "var(--bad)" },
  ".cm-searchMatch": {
    backgroundColor: "var(--search-match)",
    outline: "1px solid var(--warn)",
  },
  ".cm-searchMatch.cm-searchMatch-selected": { backgroundColor: selection },
  ".cm-tooltip": {
    backgroundColor: "var(--panel)",
    color: "var(--text)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    boxShadow: "0 4px 14px var(--shadow)",
  },
  ".cm-tooltip .cm-tooltip-arrow:before": { borderTopColor: "var(--border)" },
  ".cm-tooltip .cm-tooltip-arrow:after": { borderTopColor: "var(--panel)" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
    backgroundColor: "var(--accent-soft)",
    color: "var(--text)",
  },
  ".cm-completionMatchedText": {
    textDecoration: "none",
    color: "var(--accent)",
    fontWeight: "600",
  },
  ".cm-panels": { backgroundColor: "var(--sunken)", color: "var(--text)" },
  ".cm-panels.cm-panels-top": { borderBottom: "1px solid var(--border)" },
  ".cm-panels.cm-panels-bottom": { borderTop: "1px solid var(--border)" },
});

/** Highlighting for the parsers of CodeMirror, such as the JS view's. */
const highlightStyle = HighlightStyle.define([
  {
    tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword],
    color: "var(--t-keyword)",
  },
  {
    tag: [
      t.operator,
      t.derefOperator,
      t.compareOperator,
      t.arithmeticOperator,
      t.logicOperator,
      t.bitwiseOperator,
      t.updateOperator,
    ],
    color: "var(--t-operator)",
  },
  {
    tag: [
      t.function(t.variableName),
      t.function(t.propertyName),
      t.function(t.definition(t.variableName)),
    ],
    color: "var(--t-function)",
  },
  { tag: [t.typeName, t.className, t.namespace], color: "var(--t-type)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--t-string)" },
  { tag: t.escape, color: "var(--t-number)" },
  {
    tag: [t.number, t.bool, t.null, t.atom, t.constant(t.name), t.standard(t.name)],
    color: "var(--t-number)",
  },
  {
    tag: [t.comment, t.lineComment, t.blockComment, t.docComment],
    color: "var(--t-comment)",
    fontStyle: "italic",
  },
  { tag: [t.definition(t.variableName), t.local(t.variableName)], color: "var(--text)" },
  { tag: t.propertyName, color: "var(--t-property)" },
  { tag: [t.self, t.special(t.variableName)], color: "var(--t-param)", fontStyle: "italic" },
  { tag: [t.punctuation, t.bracket, t.separator], color: "var(--t-punct)" },
  { tag: t.invalid, color: "var(--bad)" },
]);

/** The editors' theme; `dark` tells CodeMirror's own extensions the mode. */
export const theme = (dark) => [
  editorTheme,
  EditorView.darkTheme.of(dark),
  syntaxHighlighting(highlightStyle),
];

/**
 * Cheby's comments, for Mod-/, which toggles them: Cheby has no CodeMirror
 * language, since tree-sitter highlights it, so its language data is given
 * here.
 */
export const chebyLanguageData = EditorState.languageData.of(() => [
  { commentTokens: { line: "//" } },
]);
