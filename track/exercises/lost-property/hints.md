# Hints

## Task 1

- `cheby doc list::find`. The function you give it can compare
  `item.tag`.

## Task 2

- Start from `find_item`. Its result is an option, and the owner is an
  option too.
- `option::then` chains a second step that may find nothing.

## Task 3

- `option::unwrap_or(item.owner, "unknown")` gives a name in either case.
- Interpolation takes names and fields, not function calls, so bind the
  owner with `let` first.

## Task 4

- Find the item first, then turn it into its tag: `cheby doc option::map`.

## Task 5

- `list::map` the items to their owners, then `cheby doc option::values`.
- Or look at `cheby doc list::filter_map`, which does both at once.

## Task 6

- With a ticket: `option::then(ticket, …)` looks the tag up.
- Without one: `find` by kind, as in task 4.
- `cheby doc option::or` picks the first of the two that found something.
