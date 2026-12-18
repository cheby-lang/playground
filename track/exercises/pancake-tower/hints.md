# Hints

## Task 1

- An empty stack is `Stack { items: [] }`.
- `[item, ..stack.items]` puts the item at the front of the list.

## Task 2

- `case stack.items { … }` with `[]` and `[top, ..]` arms.
- Or look at `cheby doc list::first`.

## Task 3

- `[top, ..rest]` gives you both parts. Wrap the rest in a new `Stack`.
- The result is `Some((top, rest_of_the_stack))`: a tuple inside an
  option.

## Task 4

- `cheby doc list::length`.

## Task 5

- `cheby doc list::map`. The signature `map<T, U>` says that the items may
  change their type.

## Task 6

- `cheby doc list::split_at` cuts a list in two after `count` items, and
  `cheby doc list::reverse` turns one part around.
- Check what `split_at` does with a `count` larger than the list, or
  below 0.
