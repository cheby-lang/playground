# Hints

## Task 1

- A `Pitch` is a tuple, so take it apart: `let (_, width, depth) = pitch`.

## Task 2

- `Field` is a list, so `cheby doc list::fold`, or `list::map` and
  `list::sum`, work on it as on any list.

## Task 3

- `cheby doc list::find` finds the first entry with the name, and
  `option::map` takes its value out.
- Since `lookup` is generic, it works the same for a `Lookup<Int>` and a
  `Lookup<String>`.

## Task 4

- Wrap the result: `Pegs(…)`.
- Unwrap a count with a pattern, as in `fn(sum, Pegs(n)) { … }` or
  `let Pegs(n) = pegs`.

## Task 5

- Return an anonymous function: `fn(pitch) { … }`. The `Rule` in the
  signature tells Cheby its type.

## Task 6

- `cheby doc list::all` checks every rule for one pitch.
- `cheby doc list::filter_map`, or `list::filter` and then `list::map`, keeps
  the names of the pitches that fail.
