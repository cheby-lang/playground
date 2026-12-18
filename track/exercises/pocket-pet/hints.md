# Hints

## General

- `cheby doc std::u8` lists the functions of the `U8` module, and the other integer
  modules have the same ones.
- Both sides of an operator must have the same type. Convert with `<target>::from_<source>`.

## Task 1

- `cheby doc u8::from_int` gives a `Result`. Match on it, and in the `Err` arm decide
  between 0 and 255 by the sign of the number.

## Task 2

- `cheby doc u8::checked_sub` and `cheby doc u8::checked_add` give `Err(Nil)` instead of
  panicking.
- `u8::max_value` is 255.

## Task 3

- `cheby doc u8::wrapping_add`.

## Task 4

- `moods & mood` keeps only the bit of `mood`.
- `|` sets bits. To clear a bit, keep every other one: `mood ^ 0xFF` has every bit but
  `mood`'s set.
- To count bits, look at the lowest bit with `& 1` and shift the byte right with `>> 1`
  until it is 0. A recursive helper does it.

## Task 5

- `cheby doc i8::wrapping_from_u8`.

## Task 6

- Convert each channel to a `U16` first with `cheby doc u16::from_u8`.
- Drop low bits with `>>` and move bits up with `<<`: red needs `>> 3` then `<< 11`.
- Join the three parts with `|`.
- For `red_of`, shift right by 11 and convert back with `cheby doc u8::wrapping_from_u16`.

## Task 7

- `cheby doc i64::from_int` widens an `Int`. Then multiply by the number of milliseconds in a
  day, written as a literal that takes the type `I64` from the context.
