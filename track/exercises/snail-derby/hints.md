# Hints

## Task 1

- Look up `list::length` and `list::sum` with `cheby doc`.

## Task 2

- `list::max` already returns an `Option`.
- `list::get` counts from 0, and the referee counts from 1. What does
  `list::get` return for a negative position?

## Task 3

- `list::range` does not include its end.
- Look up `list::push` and `list::reverse`.

## Task 4

- `list::contains`, or `list::any` with an anonymous function.
- `list::count` counts the elements for which a function returns `True`.
- `list::filter` keeps the elements for which a function returns `True`.

## Task 5

- `list::scan` is a fold that keeps every step.
- `list::position` finds the position of the first total that is big
  enough. The position counts from 0, and the minutes count from 1.

## Task 6

- Fold over the log with a pair as the accumulator: the length of the nap
  going on now, and the longest nap so far.
- `int::max` returns the larger of two numbers. It needs `import std::int`
  at the top of the file.
