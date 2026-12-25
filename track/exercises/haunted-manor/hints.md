# Hints

## General

- `cheby doc std::json` and `cheby doc std::json::decode` list everything you need.
- Write JSON in tests and examples as raw strings, `r#"…"#`.

## Task 1

- Call `json::object` with a list of pairs, one `case` arm per variant. `json::string` and
  `json::int` write the values.

## Task 2

- `ghost_to_json` from task 1 encodes the `phantom` field.
- `cheby doc json::nullable` and `cheby doc json::array` encode an `Option` and a `List`.

## Task 3

- Read the `"kind"` first, with `use kind <- decode::then(decode::at(["kind"], …))`, then
  return a decoder for each kind from a `case`.
- `decode::success(Wailer)` gives a ghost without reading more.
- `cheby doc decode::failure` takes a placeholder ghost and the expected name.

## Task 4

- A sighting has six keys, so `decode::object6` takes a function that builds the `Sighting`
  from six values, and then six fields in the same order.
- `cheby doc decode::optional_field` gives a default when a key is missing.
- `cheby doc decode::float` already accepts whole numbers.

## Task 5

- Write a decoder for the whole document that reads the `"sightings"` key with `decode::at`
  and `decode::list(decoder())`.
- `cheby doc result::map_error` and `cheby doc json::show` turn the error into text.

## Task 6

- Match on the `json::Value`: `json::Array(items)` and `json::Object(pairs)` need recursion,
  and every other variant counts 1.
- `list::fold` adds up the counts of the elements or of the values of the pairs.
