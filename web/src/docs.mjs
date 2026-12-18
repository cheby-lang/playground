// The documentation of the standard library, and of the package in the
// editor: what `cheby doc` gives, asked of the compiler's worker.

import * as compiler from "./compiler.mjs";
import { render } from "./markdown.mjs";

const $ = (id) => document.getElementById(id);

export class Docs {
  constructor(workbench) {
    this.workbench = workbench;
    this.modules = null;
    $("doc-search").onkeydown = (e) => {
      if (e.key === "Enter") location.hash = `#/docs/${encodeURIComponent(e.target.value.trim())}`;
    };
  }

  async lookup(query) {
    const reply = await compiler.ask({
      op: "doc",
      query,
      name: this.workbench.editor.name,
      files: this.workbench.editor.files(),
    });
    if (reply.error !== undefined) return { error: reply.error };
    return {
      entries: reply.json
        .split("\n")
        .filter((line) => line.trim() !== "")
        .map((line) => JSON.parse(line)),
    };
  }

  async enter(query) {
    if (this.modules === null) {
      const found = await this.lookup("std");
      this.modules = (found.entries ?? []).filter((entry) => entry.type === "module");
      const list = $("doc-modules");
      list.textContent = "";
      for (const module of this.modules) {
        const item = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#/docs/${module.path}`;
        a.textContent = module.path.replace(/^std::/, "");
        a.title = firstSentence(module.doc);
        item.append(a);
        list.append(item);
      }
    }
    for (const a of $("doc-modules").querySelectorAll("a")) {
      a.classList.toggle("current", a.getAttribute("href") === `#/docs/${query}`);
    }
    const body = $("doc-body");
    if (!query) {
      body.textContent = "";
      render(
        body.appendChild(document.createElement("div")),
        "# The standard library\n\nPick a module on the left, or search for a name, such as `map`, `list::fold` or `Option`. The search also finds the names of the package in the editor.",
      );
      return;
    }
    $("doc-search").value = query;
    const found = await this.lookup(query);
    body.textContent = "";
    body.scrollTop = 0;
    if (found.error !== undefined) {
      render(body.appendChild(document.createElement("div")), `# \`${query}\`\n\n${found.error}.`);
      return;
    }
    for (const entry of found.entries) body.append(this.entry(entry));
  }

  entry(entry) {
    const part = document.createElement("section");
    part.className = `doc-entry ${entry.type}`;
    if (entry.type === "module") {
      const heading = document.createElement("h1");
      heading.textContent = entry.path;
      part.append(heading);
      render(part.appendChild(document.createElement("div")), entry.doc ?? "");
      return part;
    }
    const heading = document.createElement("h2");
    heading.id = entry.name;
    const link = document.createElement("a");
    link.href = `#/docs/${entry.module.replace(/^std::/, "")}::${entry.name}`;
    link.textContent = `${entry.module.replace(/^std::/, "")}::${entry.name}`;
    heading.append(link);
    part.append(heading);
    const signature = entry.signature ?? "";
    if (signature !== "")
      render(part.appendChild(document.createElement("div")), `\`\`\`cheby\n${signature}\n\`\`\``);
    render(part.appendChild(document.createElement("div")), entry.doc ?? "");
    if (Array.isArray(entry.targets) && entry.targets.length < 2) {
      const note = document.createElement("p");
      note.className = "targets";
      note.textContent = `Only on ${entry.targets.join(" and ")}.`;
      part.append(note);
    }
    return part;
  }
}

const firstSentence = (text = "") => text.split(/(?<=\.)\s/)[0].replace(/\s+/g, " ");
