# Hints

## Task 1

- `set::from_list` drops the repeats for you, and `set::size` counts.

## Task 2

- Look up `set::insert` and `set::contains`.

## Task 3

- `set::union`, `set::intersection` and `set::difference`.

## Task 4

- Turn the challenge into a set. Is it a subset of the notebook?

## Task 5

- Fold over the members with `set::union`, starting from an empty set.
- For `seen_by_everyone`, the empty set is the wrong place to start a fold
  with `set::intersection`. Start from the first member's notebook, and
  take the club with no members apart in a `case`.

## Task 6

- Count, for each species, in how many notebooks it is.
  `map::frequencies` counts the elements of a list.
- `list::flat_map` with `set::to_list` gives one list of every notebook's
  species. The order of that list does not matter for counting.

## Task 7

- `set::to_sorted_list`, then `string::join`.
