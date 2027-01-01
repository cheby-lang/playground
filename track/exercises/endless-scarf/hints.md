# Hints

## Task 1

- `seq::from_list` makes a sequence of the colors. Which function repeats a
  sequence without end?
- `seq::take` and `seq::to_list` finish the job.

## Task 2

- Each row follows from the one before it. Look up `cheby doc seq::iterate`.
- Return the sequence itself. Do not call `seq::to_list`, which would never
  return.

## Task 3

- `seq::enumerate` counts from 0, and the rows count from 1. You can change the
  number with `seq::map`.
- `seq::find` already returns an `Option`.

## Task 4

- `seq::scan` can give the yarn used after each row.
- Keep the totals while there is enough yarn, then count them with `seq::fold`.

## Task 5

- You have both halves from the earlier tasks: colors that repeat, and `rows`.
- Look up `cheby doc seq::zip`.

## Task 6

- Give each stripe its position before you filter, or the position is lost.
- `seq::take` stops asking once it has enough elements.
