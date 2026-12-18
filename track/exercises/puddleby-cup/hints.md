# Hints

## Task 1

- `/` divides two `Int`s and drops the remainder, and `%` gives the
  remainder.
- Return both numbers at once: `(a, b)`.

## Task 2

- Take the score apart first: `let (home, away) = score`.
- A `case` on the side with string patterns, such as `"home" => …`, picks
  the new tuple. Do not forget the `_` arm.

## Task 3

- `case score { … }` with tuple patterns: `(0, 0)` first.
- Then bind the parts and add a guard, as in `(home, away) when home == away`.

## Task 4

- Reuse the shape of task 3, but return a tuple in each arm.

## Task 5

- `cheby doc list::fold`: the value it carries can be a tuple of three
  counts, starting at `(0, 0, 0)`.
- The anonymous function can take both the counts and the score apart in
  its parameter list: `fn((won, drawn, lost), (home, away)) { … }`.
