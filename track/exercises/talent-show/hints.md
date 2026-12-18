# Hints

## Task 1

- `int::compare` compares two numbers.

## Task 2

- `list::sort_with` sorts by a comparison, and it is stable.
- `order::reverse` turns a comparison around. So does swapping the two
  acts.

## Task 3

- `order::then` adds a tie-breaker. Its second argument is a function
  that takes nothing, `fn() { … }`.

## Task 4

- Compare the lengths first, then `string::lowercase` of the names.

## Task 5

- `list::first` of the ranking, or `list::min_with` with the same
  comparison as `ranking`. Why `min`?

## Task 6

- `string::compare` of the names, then the scores the other way round.
