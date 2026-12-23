// The site in Chromium, from dist/: every example's output against its
// golden, every exercise's tests failing on its stub and passing on its
// solution, and the features around them.
//
//     npm test
//
// Run `node build.mjs <std cache dir>` first, and `npx playwright install
// chromium` once.

import { spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { newManifest } from "../src/manifest.mjs";

const PORT = 8047;
const ORIGIN = `http://localhost:${PORT}/`;
let server;
let browser;

before(async () => {
  server = spawn(
    process.execPath,
    [fileURLToPath(new URL("../serve.mjs", import.meta.url)), String(PORT)],
    {
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  await new Promise((resolve) => server.stdout.once("data", resolve));
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});

/** A new page at `hash`, once the compiler is ready; its errors fail the test. */
async function open(hash = "") {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.errors = errors;
  await page.goto(ORIGIN + hash);
  await page.waitForFunction(
    () => /ready/.test(document.getElementById("status").textContent),
    null,
    {
      timeout: 120_000,
    },
  );
  return page;
}

const stdout = (page) =>
  page.$$eval("#panel-output .stdout", (spans) => spans.map((span) => span.textContent).join(""));

/** The first `cheby` block with `text` in the chapter `name` of cheby's specification. */
function specBlock(name, text) {
  const chapter = new URL(`../../cheby/docs/spec/${name}.md`, import.meta.url);
  const blocks = readFileSync(chapter, "utf8").matchAll(/^```cheby\n([^]*?)^```$/gm);
  const found = [...blocks].find(([, code]) => code.includes(text));
  assert.ok(found, `${name}.md has an example with ${text}`);
  return found[1];
}

/** Runs the module `code` in `page` and gives the text of the Output panel. */
async function output(page, code) {
  await page.evaluate(async (code) => {
    site.workbench.editor.replace("main.cheby", code);
    await site.workbench.run();
  }, code);
  return page.textContent("#panel-output");
}

const manifestOf = (page) => page.evaluate(() => site.workbench.editor.files()["cheby.toml"]);

/** A program with the items `items` that prints the value of `expression`. */
const printing = (items, expression) =>
  `import std::io\n\n${items}\nfn main() {\n  let value = ${expression}\n  io::println("{value:?}")\n}\n`;

describe("the specification's examples", () => {
  test("of contracts run and stop a wrong call", async () => {
    const page = await open("#/play");
    const clamp = specBlock("04-declarations", "ensures clamped");
    assert.match(await output(page, printing(clamp, "clamp(11, 0, 10)")), /^10\n/);
    assert.match(
      await output(page, printing(clamp, "clamp(5, 10, 0)")),
      /precondition failed: low <= high/,
    );
    const limit = specBlock("04-declarations", "invariant Limit(seconds)");
    assert.match(await output(page, printing(limit, "Limit(30)")), /^Limit\(30\)\n/);
    assert.match(
      await output(page, printing(limit, "Limit(-1)")),
      /invariant failed: seconds >= 0/,
    );
    await page.close();
  });

  test("of refined aliases run and stop a wrong value", async () => {
    const page = await open("#/play");
    const port = specBlock("04-declarations", "fn next_port");
    assert.match(await output(page, printing(port, "next_port(8080)")), /^8081\n/);
    assert.match(
      await output(page, printing(port, "next_port(0)")),
      /precondition failed: Port: p > 0 && p < 65_536/,
    );
    assert.match(
      await output(page, printing(port, "next_port(65_535)")),
      /postcondition failed: Port: p > 0 && p < 65_536/,
    );
    await page.close();
  });

  test("of capabilities ask for one, take it and say what a browser lacks", async () => {
    const page = await open("#/play");
    const code = `${specBlock("07-modules-and-packages", "fn first_line_at")}
fn main() {
  case first_line_at("notes.txt") {
    Ok(_) => io::println("read")
    Err(error) => {
      let unsupported = io::is_unsupported(error)
      io::println("unsupported: {unsupported}")
    }
  }
}
`;
    const refused = await output(page, code);
    assert.match(refused, /error\[E0086\]/);
    assert.match(refused, /file-read/);
    assert.match(await manifestOf(page), /^capabilities = \[\]$/m);
    await page.click("#panel-output .action");
    assert.match(await manifestOf(page), /^capabilities = \["file-read"\]$/m);
    assert.equal(await page.textContent("#tabs .tab.current"), "cheby.toml");
    const ran = await output(page, code);
    assert.match(ran, /^note: a browser has no files/);
    assert.match(ran, /unsupported: True\n/);
    assert.deepEqual(page.errors, []);
    await page.close();
  });
});

describe("the package's manifest", () => {
  test("is a file of the package, which goes into the share link", async () => {
    const page = await open("#/play");
    assert.equal(await manifestOf(page), newManifest("playground"));
    await page.click("#tabs >> text=cheby.toml");
    await page.evaluate(() =>
      site.workbench.editor.replace(
        "cheby.toml",
        'name = "ferry"\nversion = "0.1.0"\ntargets = ["js"]\ncapabilities = ["env"]\n',
      ),
    );
    assert.equal(await page.evaluate(() => site.workbench.editor.name), "ferry");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.click("#share");
    await page.waitForFunction(() => location.hash.startsWith("#/play/"));
    const link = await page.evaluate(() => location.href);
    const other = await open(link.slice(ORIGIN.length));
    assert.match(await manifestOf(other), /^capabilities = \["env"\]$/m);
    assert.equal(await other.evaluate(() => site.workbench.editor.name), "ferry");
    await other.close();
    await page.close();
  });

  test("declares what a program saved before it had one needs", async () => {
    const page = await open("#/docs");
    await page.evaluate(() =>
      localStorage.setItem(
        "cheby.playground",
        JSON.stringify({
          package: "playground",
          files: {
            "main.cheby":
              'import std::env\nimport std::io\n\nfn main() {\n  let home = env::get("HOME")\n  io::println("{home:?}")\n}\n',
          },
        }),
      ),
    );
    await page.goto("about:blank");
    await page.goto(`${ORIGIN}#/play`);
    await page.waitForFunction(
      () => globalThis.site?.workbench.editor.files()["cheby.toml"]?.includes('["env"]'),
      null,
      { timeout: 120_000 },
    );
    await page.evaluate(() => site.workbench.run());
    assert.equal(await stdout(page), "None\n");
    await page.close();
  });
});

describe("the editor", () => {
  const CONTRACT = [
    "import std::io",
    "",
    "/// A share of a whole.",
    "type Share = Int where s => s >= 0 && s <= 100",
    "",
    "/// Half of `share`.",
    "fn half(share: Share) -> Int",
    "  requires share != 1",
    "  ensures it => it <= share",
    "{",
    "  share / 2",
    "}",
    "",
    "fn main() {",
    "  let it = half(50)",
    '  io::println("{it}")',
    "}",
    "",
  ].join("\n");

  test("highlights contracts and refined aliases", async () => {
    const page = await open("#/play");
    await page.evaluate((code) => site.workbench.editor.replace("main.cheby", code), CONTRACT);
    await page.waitForFunction(() =>
      document.querySelector(".cm-content")?.textContent.includes("ensures"),
    );
    const keywords = await page.$$eval(".cm-content [class*=ts-keyword]", (spans) =>
      spans.map((span) => span.textContent),
    );
    for (const word of ["where", "requires", "ensures"])
      assert.ok(keywords.includes(word), `${word} is a keyword: ${keywords}`);
    await page.close();
  });

  test("shows a function's contract where it is called", async () => {
    const page = await open("#/play");
    await page.evaluate((code) => site.workbench.editor.replace("main.cheby", code), CONTRACT);
    await page.hover(".cm-content >> text=half >> nth=-1");
    const hover = page.locator(".cm-tooltip").filter({ hasText: "requires share != 1" });
    await hover.waitFor({ timeout: 30_000 });
    await page.close();
  });

  test("marks a capability that cheby.toml does not declare, until it does", async () => {
    const page = await open("#/play");
    await page.evaluate(() =>
      site.workbench.editor.replace(
        "main.cheby",
        'import std::env\nimport std::io\n\nfn main() {\n  let home = env::get("HOME")\n  io::println("{home:?}")\n}\n',
      ),
    );
    const marks = page.locator(".cm-content .cm-lintRange-error");
    await marks.first().waitFor({ timeout: 30_000 });
    await page.evaluate(() => {
      const { editor } = site.workbench;
      const text = editor.files()["cheby.toml"];
      editor.replace("cheby.toml", text.replace("[]", '["env"]'));
    });
    await page.waitForFunction(
      () => document.querySelector(".cm-content .cm-lintRange-error") === null,
      null,
      { timeout: 30_000 },
    );
    await page.close();
  });
});

describe("the playground", () => {
  test("runs the welcome program", async () => {
    const page = await open("#/play");
    await page.click("#run");
    await page.waitForFunction(() => /exit/.test(document.getElementById("status").textContent));
    assert.match(await stdout(page), /^The planets have 98 moons:\n {2}Mercury: 0\n/);
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("runs every example as its golden says", { timeout: 600_000 }, async () => {
    const page = await open("#/play");
    const failed = [];
    const count = await page.evaluate(() => site.examples.length);
    for (let i = 0; i < count; i++) {
      const { name, expected } = await page.evaluate((i) => {
        site.playground.loadExample(i);
        return site.examples[i];
      }, i);
      await page.evaluate(() => site.workbench.run());
      const got = await stdout(page);
      if (got !== expected) failed.push(`${name}:\n${got.slice(0, 400)}`);
    }
    assert.deepEqual(failed, []);
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("shares a program by link", async () => {
    const page = await open("#/play");
    await page.evaluate(() =>
      site.workbench.editor.replace(
        "main.cheby",
        'import std::io\n\nfn main() {\n  io::println("shared")\n}\n',
      ),
    );
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.click("#share");
    await page.waitForFunction(() => location.hash.startsWith("#/play/"));
    const link = await page.evaluate(() => location.href);
    const other = await open(link.slice(ORIGIN.length));
    assert.match(
      await other.evaluate(() => site.workbench.editor.files()["main.cheby"]),
      /"shared"/,
    );
    await other.close();
    await page.close();
  });

  test("reads standard input as the program runs", async () => {
    const page = await open("#/play");
    await page.evaluate(() =>
      site.workbench.editor.replace(
        "main.cheby",
        [
          "import std::io",
          "",
          "fn main() {",
          "  case io::read_line() {",
          '    Ok(Some(line)) => io::println("hello, {line}")',
          '    _ => io::println("nothing")',
          "  }",
          "}",
          "",
        ].join("\n"),
      ),
    );
    await page.evaluate(() => {
      document.getElementById("stdin").value = "";
    });
    await page.click("#run");
    await page.waitForSelector(".terminal-input input");
    await page.fill(".terminal-input input", "Ada");
    await page.press(".terminal-input input", "Enter");
    await page.waitForFunction(() => /exit/.test(document.getElementById("status").textContent));
    assert.equal(await stdout(page), "hello, Ada\n");
    await page.close();
  });

  test("says why a constant cannot hash here", async () => {
    const page = await open("#/play");
    await page.evaluate(() =>
      site.workbench.editor.replace(
        "main.cheby",
        [
          "import std::io",
          "import std::uuid",
          "",
          'const id: uuid::Uuid = uuid::v5(uuid::url, "https://example.com/")',
          "",
          "fn main() {",
          "  io::println(uuid::show(id))",
          "}",
          "",
        ].join("\n"),
      ),
    );
    const built = await page.evaluate(() => site.workbench.build());
    assert.equal(built.ok, false);
    assert.match(built.diagnostics, /waits for the host, and a constant cannot wait on this host/);
    assert.doesNotMatch(built.diagnostics, /internal compiler error/);
    await page.close();
  });

  test("asks before an example replaces an edited program", async () => {
    const page = await open("#/play");
    const asked = [];
    page.on("dialog", (dialog) => {
      asked.push(dialog.message());
      dialog.dismiss();
    });
    await page.selectOption("#examples", "0");
    assert.deepEqual(asked, []);
    await page.evaluate(() => site.workbench.editor.replace("main.cheby", "// mine\n"));
    await page.selectOption("#examples", "welcome");
    assert.equal(asked.length, 1);
    assert.equal(
      await page.evaluate(() => site.workbench.editor.files()["main.cheby"]),
      "// mine\n",
    );
    await page.close();
  });

  test("goes to a definition in std", async () => {
    const page = await open("#/play");
    await page.click(".cm-content >> text=println >> nth=0");
    await page.keyboard.press("F12");
    await page.waitForFunction(
      () => document.querySelector("#tabs .tab.current")?.textContent === "std/io.cheby",
    );
    assert.deepEqual(Object.keys(await page.evaluate(() => site.workbench.editor.files())), [
      "main.cheby",
      "cheby.toml",
    ]);
    await page.close();
  });
});

describe("the track", () => {
  test(
    "each exercise fails on its stub and passes on its solution",
    { timeout: 1_800_000 },
    async () => {
      const page = await open("#/learn");
      const track = await page.evaluate(() => site.learn.load());
      const problems = [];
      for (const slug of track.sections.flatMap((section) => section.exercises)) {
        const result = await page.evaluate(async (slug) => {
          history.replaceState(null, "", `#/learn/${slug}`);
          await site.route();
          const stub = await site.workbench.test();
          const exercise = site.learn.track.exercises[slug];
          for (const [name, text] of Object.entries(exercise.solution))
            site.workbench.editor.replace(name, text);
          const solved = await site.workbench.test();
          return {
            stub: stub && { passed: stub.passed, failed: stub.failed },
            solved: solved && {
              passed: solved.passed,
              failed: solved.failed,
              text: solved.text.slice(-600),
            },
          };
        }, slug);
        if (result.stub !== null && result.stub.failed === 0)
          problems.push(`${slug}: the stub passes`);
        if (result.solved === null || result.solved.failed > 0 || result.solved.passed === 0) {
          problems.push(`${slug}: the solution fails: ${JSON.stringify(result.solved)}`);
        }
      }
      assert.deepEqual(problems, []);
      const progress = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("cheby.progress")),
      );
      const exercises = readdirSync(new URL("../../track/exercises/", import.meta.url));
      assert.equal(
        Object.values(progress).filter((state) => state === "done").length,
        exercises.length,
      );
      assert.deepEqual(page.errors, []);
      await page.close();
    },
  );
});

describe("an exercise", () => {
  test("keeps its code when the learner leaves right after an edit", async () => {
    const page = await open("#/learn/garden-robot");
    await page.waitForFunction(() => site.workbench.editor.name === "garden_robot");
    await page.evaluate(() => {
      site.workbench.editor.replace("garden.cheby", "// mine\n");
      location.hash = "#/learn/neon-signs";
    });
    await page.waitForFunction(() => site.workbench.editor.name === "neon_signs");
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("cheby.exercise.garden-robot")),
    );
    assert.equal(saved["garden.cheby"], "// mine\n");
    await page.close();
  });

  test("shows cheby.toml only where it matters", async () => {
    const page = await open("#/learn/garden-robot");
    const tabs = (name) =>
      page
        .waitForFunction((name) => site.workbench.editor.name === name, name)
        .then(() => page.$$eval("#tabs .tab", (tabs) => tabs.map((tab) => tab.textContent)));
    assert.ok(!(await tabs("garden_robot")).includes("cheby.toml"));
    await page.evaluate(() => (location.hash = "#/learn/customs-house"));
    assert.ok((await tabs("customs_house")).includes("cheby.toml"));
    await page.close();
  });

  test("hides the JS and MIR panels, which need a main", async () => {
    const page = await open("#/learn/garden-robot");
    await page.waitForFunction(() => site.workbench.editor.name === "garden_robot");
    assert.equal(await page.isVisible("button[data-panel=js]"), false);
    assert.equal(await page.isVisible("button[data-panel=mir]"), false);
    assert.equal(await page.isVisible("#reset"), true);
    await page.close();
  });
});

describe("the docs", () => {
  test("show an item of std", async () => {
    const page = await open("#/docs/list::map");
    await page.waitForSelector(".doc-entry");
    assert.match(await page.textContent("#doc-body"), /pub fn map<T, U>/);
    assert.ok((await page.locator("#doc-modules li").count()) > 40);
    await page.close();
  });
});
