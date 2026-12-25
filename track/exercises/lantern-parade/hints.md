# Hints

## General

- The condition comes after the type: `type Name = Int where n => … as "…"`. It may start the
  next line, indented by two spaces.
- An alias is checked where it is written. Look at each signature and ask which numbers are
  brightnesses.

## Task 1

- Join two comparisons with `&&`.
- A `case` with no subject tries conditions in order: `case { level == 0 => "off" … _ => … }`.

## Task 2

- `cheby doc int::clamp` keeps a number between two ends.

## Task 3

- The field is `brightness: Brightness`.
- `brighten` from task 2 does the work, and `Lantern { ..lantern, brightness: … }` gives a copy
  with another brightness.

## Task 4

- `cheby doc list::is_empty` says whether a list has no items, and `!` turns a `Bool` around.
- `cheby doc list::sum` adds the numbers up, and `/` between two `Int`s rounds toward 0.

## Task 5

- `cheby doc int::parse` reads a number from text.
- An arm can have a condition of its own: `Ok(n) when …`.
