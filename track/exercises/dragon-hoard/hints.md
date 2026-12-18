# Hints

## Task 1

- `map::new` makes an empty map. The result type of `empty_hoard` tells
  Cheby what kind.
- Look up `map::get_or` with `cheby doc`.

## Task 2

- `map::upsert` calls a function with `Some` of the current count, or
  `None`.

## Task 3

- For `from_loot`, fold over the loot, starting from an empty hoard, and
  stash each pair.
- For `from_pile`, there is a function of `std::map` that counts.

## Task 4

- Compare the count with the pieces to spend in a `case` without a
  subject, or with a guard.
- `map::insert` replaces a count, and `map::remove` takes a treasure out.

## Task 5

- `map::fold` over the hoard, and look up each price with a default of
  `0`.

## Task 6

- `map::merge` would let one count win over the other. Fold over one
  hoard and stash each of its treasures into the other.

## Task 7

- `map::to_sorted_list` gives the entries in the order of the keys.
- Then map each pair to a line: an anonymous function can take a tuple
  apart in its parameter, `fn((name, count)) { … }`.
