# Hints

## Task 1

- Match `[]` and `[_, ..rest]`.
- `1 + count_readings(rest)` works on short lists, but overflows the
  stack on long ones. Carry the count in an accumulator instead, inside a
  local helper function.

## Task 2

- The pattern `[a, b, ..rest]` names two neighbours.
- Recur on `[b, ..rest]`, so that `b` becomes the first of the next pair.
- A `when` guard, or `int::max(b - a, 0)`, keeps only the rises.

## Task 3

- `[a, b, c, ..rest]` names three neighbours at once. Is `b` a peak?
- Then move along by one: recur on `[b, c, ..rest]`.

## Task 4

- `[a, b, ..rest]` again, and build the answer with `[x, ..smooth(…)]`.
- Any shorter list smooths to `[]`.

## Task 5

- Carry two numbers: the length of the current climb and the best so far.
- On a rise, the current climb grows by one. Otherwise it starts again at 0.
- `cheby doc int::max` keeps the best.
