// The package's manifest, cheby.toml: what the page and its build read of it.
// The page shows it in a tab of the editor and hands it to the compiler as
// it is, so the capability check is the one that `cheby check` makes
// (cheby's D-3010).

/** The manifest's name among a package's files, whose other names are paths under src/. */
export const MANIFEST = "cheby.toml";

/**
 * The manifest of a new package `name`: what `cheby new` writes, for the one
 * target that a page runs.
 */
export const newManifest = (name) =>
  `name = "${name}"\nversion = "0.1.0"\ntargets = ["js"]\ncapabilities = []\n`;

/**
 * `text` for the one target that a page runs: with `js` as its target when it
 * names none, since a package builds for native code too by default, and
 * without the C code of a `[native]` table, which such a package cannot have.
 */
export function forPage(text) {
  if (/^targets\s*=/m.test(text)) return text;
  return text
    .replace(/^version\s*=.*\n/m, '$&targets = ["js"]\n')
    .replace(/^\[native\]\n(?:(?!\[).*\n)*/m, "")
    .replace(/\n+$/, "\n");
}

/** The package's name, or null when the text has none that the compiler takes. */
export const nameOf = (text) => /^name\s*=\s*"([a-z][a-z0-9_]*)"/m.exec(text)?.[1] ?? null;

/** The capabilities that the manifest declares. */
export function capabilitiesOf(text) {
  const list = /^capabilities\s*=\s*\[([^\]]*)\]/m.exec(text)?.[1] ?? "";
  return [...list.replace(/#.*$/gm, "").matchAll(/"([^"]*)"/g)].map((m) => m[1]);
}

/** What a browser does not give a program, by the capability that asks for it. */
const MISSING = {
  "file-read": "files",
  "file-write": "files",
  "net-listen": "connections to listen for",
  process: "other programs to start",
};

/** Whether a browser gives a program what the capability `name` asks for. */
export const inBrowser = (name) => !Object.hasOwn(MISSING, name);

/**
 * What to tell the reader before a program with the manifest `text` runs:
 * the declared capabilities that a browser cannot give, or "" when it gives
 * them all.
 */
export function browserLimits(text) {
  const declared = capabilitiesOf(text);
  const lines = [];
  const missing = declared.filter((name) => !inBrowser(name));
  if (missing.length > 0) {
    const names = missing.map((name) => `\`${name}\``).join(", ");
    const things = [...new Set(missing.map((name) => MISSING[name]))].join(" and no ");
    lines.push(
      `note: a browser has no ${things}, so what needs ${names} fails here with an error for which \`io::is_unsupported\` is True. It works with \`cheby run\` on your computer.`,
    );
  }
  if (declared.includes("net-connect")) {
    lines.push(
      "note: in a browser, `net-connect` reaches only web servers that let this page ask them, through `std::http`.",
    );
  }
  return lines.map((line) => `${line}\n`).join("");
}
