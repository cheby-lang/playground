# Hints

## Task 1

- A comparison such as `>=` already gives a `Bool`. Return it.

## Task 2

- Two conditions must both hold: use `&&`.
- `!` turns `True` into `False`.

## Task 3

- Any one of three conditions is enough: use `||`.

## Task 4

- Comparisons do not chain, so `13 <= hour <= 15` is an error. Join two
  comparisons with `&&`.

## Task 5

- "Exactly one" is the same as "the two are different".

## Task 6

- `bool::show` turns a `Bool` into text, and so does a hole in a string.
  To call `bool::show`, write `import std::bool` first.
