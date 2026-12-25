# The format of an exercise

The track teaches Cheby and its standard library through exercises that run in
the browser: the learner edits code, presses Test, and the page runs the
exercise's `test` blocks with `cheby test` on the JavaScript target.

## Kinds

- A **concept** exercise teaches one concept. Its `introduction.md` is the
  lesson: it explains the concept from scratch with small examples, as a
  chapter of a good book would. Its `instructions.md` is a short story split
  into numbered tasks, each a small step that uses what the lesson showed.
- A **practice** exercise applies several concepts that came before it. It has
  no lesson, only instructions, and it is a little larger and more of a puzzle.

## Files

Each exercise is a directory `track/exercises/<slug>/`, where the slug is
kebab-case, such as `lasagna-time`:

```text
track/exercises/<slug>/
  exercise.toml
  introduction.md          concept exercises only: the lesson
  instructions.md          the task
  hints.md                 hints, one `## Task N` section per task (practice: `## General`)
  cheby.toml               name = the slug with _ for -, version = "0.1.0", and
                           capabilities, which most exercises leave empty
  src/<module>.cheby       the stub that the learner edits
  src/<module>_test.cheby  the tests, which the learner reads but does not edit
  .meta/example/src/<module>.cheby   a solution that passes every test
```

An exercise may have more than one file to edit, such as a module lesson with
two modules, a foreign JavaScript file `src/<name>.mjs`, or `cheby.toml` in an
exercise about capabilities. List them all in `exercise.toml`, and put each
one's solution under `.meta/example/` at the same path. The page shows
`cheby.toml` when the learner edits it or when it declares a capability.

`exercise.toml`:

```toml
slug = "lasagna-time"
title = "Lasagna Time"
kind = "concept"                 # or "practice"
blurb = "One sentence that the list of exercises shows."
concepts = ["basics"]            # concept: the ids it teaches; practice: the ids it uses
prerequisites = []               # concept ids that must come first
difficulty = 1                   # 1 to 5
editable = ["src/lasagna.cheby"]
tests = ["src/lasagna_test.cheby"]
```

## Rules

- **Original stories.** Write your own stories and names. Do not copy
  exercises from Exercism or anywhere else. Keep them a little playful and
  concrete: a bakery, a space station, a library, a lighthouse, a game. A
  learner should want to solve the next task.
- **The stub compiles.** Every function the tests call exists with its full
  signature, and its body is `todo as "<a short hint>"`. A constant cannot be
  `todo` (constants are evaluated at compile time), so a stub constant gets a
  placeholder value of its type and a `// TODO:` comment. Types the learner
  must define in a task may be given in the stub when the tests need them to
  compile; otherwise the task says to write them and the stub has a commented
  outline. One compile error fails every test, so prefer stubs that compile.
- **The stub fails.** Against the stub, most tests fail, and each task has at
  least one test that fails.
- **The example passes**, on both targets:
  `cheby test` and `cheby test --target js` in a copy of the exercise
  with the example's files in place of the stub's.
- **Tests.** One module `src/<module>_test.cheby`, starting with a `//!`
  comment, importing the learner's module as `import <package>::<module>`.
  Name each test `"<task>. <what it checks>"`, such as `"2. half a lasagna takes
20 minutes"`, numbered by the task it checks; a practice exercise numbers
  its tests 1, 2, 3 in order. Test names are unique. Tests are deterministic:
  seed any randomness, never print the order of a `Map` or a `Set`, keep
  every `Int` within ±(2^53 - 1) (JavaScript's range), and never sleep long.
  Use property tests (`std::property`) where a rule matters more than a few
  values, and check edge cases.
- **No files, network or processes.** A browser has none, so no exercise may
  need `std::file`, `std::http`, `std::net` or `std::process`, or read
  standard input. Of the capabilities, an exercise's solution can declare
  `env` and `foreign`.
- **No runnable doc examples in stubs or examples**, unless the exercise is
  about them: `cheby test` runs every `cheby` block of a doc comment.
  Tag other blocks `text`.
- **Valid, formatted Cheby.** Every `.cheby` file is in the form that
  `cheby fmt` gives (run `cheby fmt` in the package), starts with a `//!`
  comment, and documents each `pub` item with `///`. Every `cheby` block
  in the Markdown files that starts with an item is a module of its own that
  compiles and whose tests pass. One that starts with a statement is a
  fragment, of which only the form is checked. `track/verify.mjs` does both. A `js` block that starts with a
  comment such as `// src/lamp.mjs` is the foreign file of the block before it.
- **Markdown.** Plain, short sentences. Second person ("you"). Code in
  backticks. Tables are aligned as Prettier aligns them. The lesson ends with a
  short summary of what was new.
- **Hints** help without giving the answer away: name the function to look up
  with `cheby doc`, or the pattern to use.

## Concepts

A concept id is kebab-case, such as `basics`, `records` or `fibers`. The
order of the track is in `track/track.toml`.
