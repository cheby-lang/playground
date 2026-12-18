# Hints

## General

- A failure that a correct program can meet is a value. A bug is a panic.
- `panic as "…"`, `assert … as "…"` and `let assert … as "…"` all take their message
  after `as`, and the message may interpolate names: `"no sector {sector}"`.

## Task 1

- Match on the text with a `case`: string literals work as patterns.
- The last arm, `_`, catches every other word and returns an `Err`.

## Task 2

- `panic` has the type `Never`, so it can be the body of the last arm of a `case` whose
  other arms give a `String`.
- `%` keeps the sign of the number on its left, so `-10 % 360` is `-10`. Look up
  `cheby doc int::modulo`, which always gives a result from 0 to 359 here.
- Integer division `/` turns a bearing from 0 to 359 into a sector from 0 to 3.

## Task 3

- `assert` works in any function, not only in tests: `assert condition as "message"`.

## Task 4

- `cheby doc list::find_map` finds the first entry for which a function gives `Some`.
- Take a tuple apart with `let (name, wick) = entry`.
- `cheby doc option::expect` takes the value out of a `Some`.

## Task 5

- `cheby doc string::split_once` splits at the first space and gives an `Option` of a pair.
- The pattern `Some((time, _))` matches that pair and binds the time.
