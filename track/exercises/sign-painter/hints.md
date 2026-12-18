# Hints

## Task 1

- `string::words` splits at any whitespace and drops the empty parts.
  Join the words again.

## Task 2

- Work on one word at a time with `list::map`.
- `string::first` gives the first letter as an `Option`, and
  `string::drop_start` the rest of the word.

## Task 3

- `string::to_graphemes` splits text into characters as a reader sees
  them.
- A character is whitespace when `string::trim` leaves nothing of it.

## Task 4

- Work out how many spaces are missing, and how many go on the left.
  Integer division rounds down.
- `string::pad_start` and `string::pad_end` pad to a width.

## Task 5

- `list::map` with `string::length`, then `list::max`, finds the width of
  the longest line. What is it for a sign with no lines?
- `string::repeat` draws the border, and `string::join` with `"\n"` puts
  the rows together.

## Task 6

- `string::replace` replaces every occurrence. A pipeline of three
  replacements reads well.

## Task 7

- `string::lines` gives the lines, and `list::filter_map` keeps the
  `Some` results of a function that reads one line.
- `string::split_once` cuts at the arrow.
- `string::ends_with`, `string::remove_suffix` and `int::parse` read the
  distance.
