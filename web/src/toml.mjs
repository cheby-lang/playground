// Highlighting for the manifest's tab: the part of TOML that a cheby.toml
// uses. The language server reports its errors.

import { StreamLanguage } from "@codemirror/language";

export const toml = StreamLanguage.define({
  name: "toml",
  startState: () => ({ value: false }),
  token(stream, state) {
    if (stream.sol()) state.value = false;
    if (stream.eatSpace()) return null;
    if (stream.match(/^#.*/)) return "comment";
    if (stream.sol() && stream.match(/^\[[^\]]*\]/)) return "typeName";
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return state.value ? "string" : "propertyName";
    if (stream.match(/^(?:true|false)\b/)) return "bool";
    if (state.value && stream.match(/^[+-]?\d[\d_.]*/)) return "number";
    if (stream.match(/^[A-Za-z0-9_-]+/)) return "propertyName";
    if (stream.next() === "=") state.value = true;
    return null;
  },
  languageData: { commentTokens: { line: "#" } },
});
