# Hints

## General

- `cheby doc std::uuid` and `cheby doc std::url` list everything you need.

## Task 1

- `cheby doc string::trim` and `cheby doc string::lowercase` tidy the name.
- `cheby doc uuid::v5`.

## Task 2

- `uuid::parse` reads every form of the label. `result::map` turns the `Uuid` into its
  text with `uuid::show`.

## Task 3

- `cheby doc uuid::v4`.

## Task 4

- `cheby doc url::encode_query` writes the whole query from a list of pairs. The page number
  becomes text with `int::show`.

## Task 5

- `cheby doc url::encode_segment`, and `{id}` writes the UUID.

## Task 6

- `cheby doc string::split_once` cuts the link at `?`.
- `cheby doc url::decode_query` gives the pairs in order.
- `list::find_map` finds the first pair with a given name.
- `use x <- result::try(…)` chains the steps, and `option::to_result` turns a missing pair into
  an `Err`.
