# Hints

## General

- The tab `cheby.toml` is part of the exercise. `capabilities` is a list of strings.

## Task 1

- `cheby doc env::get` gives the type of the function and the capability that it needs.
- The help of the error has the whole line for `cheby.toml`. It adds to the list, so look at what
  was there before.
- `cheby doc option::unwrap_or` gives a value for `None`. A `case` works too.

## Task 2

- `lookup` is a function: call it as `lookup("SKERRY_STAMP")`.
- A function is a value: `stamp_from(env::get)`.

## Task 3

- `cheby doc list::contains` says whether a thing is in a list, and `cheby doc list::filter`
  keeps the things that pass a test.
- `cheby doc list::unique` drops what came before.

## Task 4

- `unused` is `undeclared` the other way round, without the repeats.
- In `inspect`, a `case` over both lists says it all: `case undeclared(…), unused(…) { … }`.
- `cheby doc string::join` puts commas between the things.
