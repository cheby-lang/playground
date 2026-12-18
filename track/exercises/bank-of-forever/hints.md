# Hints

## General

- `cheby doc std::bigint` lists everything in the module.
- There are no `BigInt` literals: write `bigint::from_int(2)` for 2.

## Task 1

- `cheby doc string::replace` removes the spaces.
- `cheby doc bigint::parse` already rejects empty and non-numeric text.

## Task 2

- `cheby doc list::sum` works for any type with `+`, given the zero to start from.

## Task 3

- Doubling `n` times is multiplying by 2ⁿ. `cheby doc bigint::pow`.

## Task 4

- Use `guard heirs > 0 else { … }` to leave early.
- `/` and `%` on two `BigInt`s give the share and the rest.

## Task 5

- Make `BigInt`s from `int::min_safe` and `int::max_safe` and compare with `<` and `>`.
- Inside the limits, `int::from_bigint` always succeeds.

## Task 6

- Write the absolute value with `bigint::show` and `bigint::abs`, and add the sign as the
  last step.
- Group digits from the right: reverse the text, cut it into chunks of three with
  `string::to_code_points` and `list::chunks`, join the chunks with spaces, and reverse back.
