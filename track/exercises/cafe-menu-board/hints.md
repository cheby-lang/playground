# Hints

## General

- Build each line from pieces that have names, and check the lengths of the
  pieces with `string::length`.
- `cheby doc std::string` lists the functions that cut, repeat and pad text.

## Prices

- `/` and `%` by 100 split cents into whole units and the cents left over.
- `string::pad_start` puts a `"0"` in front of a single digit.
- `int::show` turns an `Int` into text.

## Menu lines

- Work out the room for the item first: the width minus the length of the
  price and the two dots.
- `string::slice` keeps the first characters of a text.
- `string::repeat` makes the run of dots.

## Centred text

- Integer division halves the spaces and drops the odd one, which goes on
  the right.

## The header

- Reuse `centered`. `string::uppercase` makes the capitals.

## Today's special

- A `case` on the discount picks one of the three kinds of line.
- `cents * (100 - discount) / 100` rounds down.
