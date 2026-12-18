# Hints

## Task 1

- Take the position apart first: `let (x, y) = position`.
- A `case` on the direction returns a new tuple in each arm.

## Task 2

- Take both positions apart, with different names for their parts.
- The distance along one axis is never negative: `int::abs` from `std::int`
  helps.

## Task 3

- Take each leg apart into a direction and paces.
- Walk the first leg, give the position a name, then walk the second leg from
  there. Each position needs its own name.

## Task 4

- Work out the north-south word and the east-west word separately, each in a
  `case` without a subject that gives `""` when there is no difference.
- Then a `case` on both words decides how to join them.

## Task 5

- `follow` from `(0, 0)` gives the spot. Take it apart, so that `x` and
  `y` can go into holes of the string.
- A `case` on whether the spot is the landing chooses between the two
  reports.
