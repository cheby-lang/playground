# Hints

## Task 1

- A `case` on the amount has one arm per measure.
- The constants `drops_per_spoon` and `spoons_per_flask` are there to be
  used.

## Task 2

- `/` and `%` split a number of drops: `drops / 240` whole flasks, and
  `drops % 240` drops left over for the spoons and the drops.
- A `priv` helper that gives `Option<String>`, `None` for zero, makes the
  empty parts easy to drop: `option::values` keeps the `Some`s.
- `string::join(parts, ", ")` puts the parts together.

## Task 3

- Convert both amounts to drops, add them, and convert back with a helper that
  picks the measure. `pour` will need the same helper.
- Check `0` before the others, since `0 % 240` is `0` too.
- An example imports what it uses beyond the documented module. To write
  `Drops(30)` without `measures::`, start the example with
  `import apothecary_handbook::measures::{Drops, Flasks, Spoons}`.

## Task 4

- `guard drops <= held else { panic as "…" }` stops early.
- The tag of an example that must panic is `cheby should_panic`.
- An example ends as a test does: `let _ = measures::pour(…)` throws away a
  value you do not need.

## Task 5

- The tag of an example that must not compile is `cheby compile_fail`.
- A module's `//!` comment holds Markdown, and its example uses
  `//!` on every line, the fences too.
- The module example runs as the test `doc`.
