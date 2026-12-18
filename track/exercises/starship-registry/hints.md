# Hints

## General

- `cheby doc std::bigint` lists the operations on `BigInt`. The operators `%`, `-` and
  `==` work on it as on `Int`.

## Task 1

- `string::replace` and `string::uppercase`.

## Task 2

- `string::to_code_points` gives the characters one by one.
- `int::parse_base(character, 36)` reads a digit or a letter as a number from 0 to 35,
  so letters already give 10 to 35. It also accepts small letters, so check those out first.
- Join the pieces into one long text of digits, then `bigint::parse` it.

## Task 3

- `bigint::from_int(97)` and `bigint::from_int(98)`.
- `int::from_bigint` turns the small result back into an `Int`, and `string::pad_start`
  gives it two digits.

## Task 5

- `string::slice(code, 0, 4)` and `string::drop_start(code, 4)` cut a code in two.

## Task 6

- `list::chunks` groups the characters.
