# Hints

## General

- Write the parts in order: each one can call the ones before it.
- `%` gives the remainder of a division, so `year % 4 == 0` tells whether a
  year divides by 4.

## Leap years

- Combine three remainders with `&&`, `||` and `!=`.

## Month lengths

- A `case` on the month with alternatives, such as `4 | 6 | 9 | 11`, covers
  the months of 30 days.
- February needs a `case` of its own, or a guard.

## Real dates

- You do not need to check the month separately: the length of a month that
  does not exist is `0`, so it never allows a day.

## Day of the year

- Add up the days of the months before the date's month. A `case` on the
  month can give the days before each month in a common year, such as `31`
  before February and `59` before March.
- In a leap year, every date after February is one day later.

## The day of the week

- Count the days that passed since the 1st of January of the year 1. That
  first day itself counts as 0. Before the year `y`, there were
  `(y - 1) * 365` days plus one for each leap year before it.
- The leap years before `y` are `(y - 1) / 4 - (y - 1) / 100 + (y - 1) / 400`.
- `day_of_year` gives the days within the year, but it starts at 1, not 0.
- The count `% 7` gives a number from 0 to 6, where 0 is Monday.

## The window

- A `case` on `is_valid_date` chooses between the two kinds of text.
- Bind the month's name and the weekday's name with `let` before you put
  them into a string.
