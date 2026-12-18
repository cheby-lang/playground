# Hints

## Task 1

- `readings |> list::filter(_, …)` with an anonymous function that keeps a
  reading of `0` or more.

## Task 2

- Pipe the readings into `valid_readings`, which has one parameter, so it
  needs no hole.
- `list::sum`, then a division. `int::div(_, 10)` works as a stage, with
  `_` as the hole. Look up `int::div` with `cheby doc`.

## Task 3

- Sort the valid readings, turn them around, and take the first few.
- Look up `list::sort`, `list::reverse` and `list::take`.

## Task 4

- `list::map` turns each reading into a string such as `"4mm"`, and
  `string::join` puts the parts together.
- A pipeline gives one value. Look at that value, a string, in a `case` to
  handle the empty bulletin.

## Task 5

- `int::clamp` keeps a number between two bounds. Look it up with
  `cheby doc int::clamp`.
- Inside `list::map(_, …)` you can use a function capture with a hole of
  its own.

## Task 6

- `list::chunks` cuts a list into pieces of the same length.
- Map each day to its total of valid readings, then count the days whose
  total is large enough.
