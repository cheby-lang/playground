// Cheby's highlighting for CodeMirror: a stream mode with the keywords of
// tree-sitter-cheby's highlights.scm, which the spike uses until a Lezer
// grammar, or tree-sitter's, takes its place.

import { StreamLanguage } from "@codemirror/language";

const KEYWORDS = new Set([
  "as", "assert", "case", "const", "dyn", "else", "exposed", "fn", "guard", "import",
  "interface", "let", "panic", "priv", "pub", "test", "todo", "type", "use", "when",
]);
const ATOMS = new Set(["True", "False", "Nil"]);

/** Inside a string: the text up to its end or an interpolation. */
function string(stream, state) {
  while (!stream.eol()) {
    const next = stream.next();
    if (next === "\\") {
      stream.next();
    } else if (next === "{") {
      state.stack.push("interpolation");
      state.inString = false;
      stream.backUp(1);
      if (stream.pos > stream.start) return "string";
      stream.next();
      return "meta";
    } else if (next === '"') {
      state.inString = false;
      return "string";
    }
  }
  return "string";
}

export const cheby = StreamLanguage.define({
  name: "cheby",
  startState: () => ({ inString: false, stack: [] }),
  token(stream, state) {
    if (state.inString) return string(stream, state);
    if (stream.eatSpace()) return null;
    if (stream.match("//")) {
      const doc = stream.peek() === "/" || stream.peek() === "!";
      stream.skipToEnd();
      return doc ? "docComment" : "comment";
    }
    if (stream.eat('"')) {
      state.inString = true;
      return string(stream, state);
    }
    if (state.stack.length > 0 && stream.peek() === "}") {
      stream.next();
      state.stack.pop();
      state.inString = true;
      return "meta";
    }
    if (stream.match(/^\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?/)) return "number";
    if (stream.match(/^@!?[a-z_][A-Za-z0-9_]*/)) return "meta";
    const word = stream.match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (word) {
      const text = word[0];
      if (KEYWORDS.has(text)) return "keyword";
      if (ATOMS.has(text)) return "atom";
      if (/^[A-Z]/.test(text)) return "typeName";
      if (stream.match(/^\s*\(/, false)) return "variableName.function";
      return "variableName";
    }
    if (stream.match(/^(::|->|=>|\|>|[-+*\/%=<>!&|^]+)/)) return "operator";
    stream.next();
    return null;
  },
  languageData: { commentTokens: { line: "//" } },
});
