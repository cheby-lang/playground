# Hints

## Task 1

- Call `step` on the potency, then call it again on what it returned.

## Task 2

- The result type `fn(Int) -> Int` means you return an anonymous function,
  `fn(potency) { … }`.
- The anonymous function can use `strength` and `parts`: it captures them.

## Task 3

- Return an anonymous function that calls `first`, and then `second` on
  the result.

## Task 4

- `list::fold` with the potency as the accumulator. Each element is a
  step: call it on the accumulator.

## Task 5

- `list::map` with `int::min(_, limit)`. Look up `int::min` with
  `cheby doc`.
- `stronger_than` returns a `fn(Int) -> Bool`.

## Task 6

- Look up `function::iterate` and `function::fixpoint` with `cheby doc`.
- Pass `cool` itself, without calling it.
