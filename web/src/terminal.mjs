// The output panel: what a program writes, a line to type its input into
// while it reads, and places in the sources, such as `src/main.cheby:3:7`,
// as links that open the module at that place.

const PLACE = /((?:src\/[\w/]+\.(?:cheby|mjs))|cheby\.toml):(\d+)(?::(\d+))?/g;

export class Terminal {
  /**
   * `root` is the panel's element. `onPlace(file, line, column)` opens a
   * place, with the file's name under src/, or cheby.toml, and 1-based numbers.
   */
  constructor(root, onPlace) {
    this.root = root;
    this.onPlace = onPlace;
    this.out = document.createElement("pre");
    this.out.className = "terminal-output";
    this.out.setAttribute("aria-live", "polite");
    this.prompt = document.createElement("form");
    this.prompt.className = "terminal-input";
    this.prompt.hidden = true;
    this.input = document.createElement("input");
    this.input.setAttribute("aria-label", "Input to the program");
    this.input.placeholder =
      "The program waits for a line: type it and press Enter. Ctrl+D ends the input.";
    this.prompt.append(this.input);
    root.append(this.out, this.prompt);
    this.onLine = null;
    this.prompt.onsubmit = (e) => {
      e.preventDefault();
      const line = this.input.value;
      this.input.value = "";
      this.write(`${line}\n`, "echo");
      this.onLine?.(`${line}\n`);
    };
    this.input.onkeydown = (e) => {
      if (e.key === "d" && e.ctrlKey) {
        e.preventDefault();
        this.onLine?.(null);
      }
    };
  }

  clear() {
    this.out.textContent = "";
    this.reading(null);
  }

  /** Appends `text` of `kind`: stdout, stderr, echo or note. */
  write(text, kind = "stdout") {
    const stick = this.out.scrollTop + this.out.clientHeight >= this.out.scrollHeight - 4;
    const span = document.createElement("span");
    span.className = kind;
    let at = 0;
    for (const m of text.matchAll(PLACE)) {
      span.append(text.slice(at, m.index));
      const link = document.createElement("a");
      link.href = "#";
      link.textContent = m[0];
      const file = m[1].replace(/^src\//, "");
      const [line, column] = [Number(m[2]), Number(m[3] ?? 1)];
      link.onclick = (e) => {
        e.preventDefault();
        this.onPlace(file, line, column);
      };
      span.append(link);
      at = m.index + m[0].length;
    }
    span.append(text.slice(at));
    this.out.append(span);
    if (stick) this.out.scrollTop = this.out.scrollHeight;
  }

  /** Appends a button that says `label` and does `run` once. */
  action(label, run) {
    const button = document.createElement("button");
    button.className = "action";
    button.textContent = label;
    button.onclick = () => {
      button.disabled = true;
      run();
    };
    this.out.append(button, "\n");
    this.out.scrollTop = this.out.scrollHeight;
  }

  /** Shows the input line, which hands each line to `onLine`, or hides it with null. */
  reading(onLine) {
    this.onLine = onLine;
    this.prompt.hidden = onLine === null;
    if (onLine !== null) this.input.focus({ preventScroll: true });
  }

  text() {
    return this.out.textContent;
  }
}
