# Hints

## Task 1

- A `case` without a subject takes the first condition that holds:
  `case { knots >= 50 => … }`.
- `log::warn_with(message, [log::int("knots", knots)])` logs a warning with a
  field.

## Task 2

- `list::enumerate` pairs each lamp with its index, from 0.
- `list::each` runs a function for each element; `list::count` counts the lamps
  that are out.

## Task 3

- Look up `cheby doc log::with_fields`. With `use <-`, the rest of the function
  is its body.
- `report_wind` takes one argument, so you can hand it to `list::each` as it
  is.

## Task 4

- A record's fields are `record.timestamp`, `record.level`, `record.message`
  and `record.fields`.
- `time::show`, `log::show` and `string::uppercase` give the first two parts.
- `log::field_name` and `log::field_value` read a field. Map each field to its
  text and join them with `string::join`.

## Task 5

- `log::custom_logger(log::Warn, handle)` keeps only warnings and errors, and
  calls `handle` with each of them.
- A logger cannot return anything, so let `handle` send each entry into a
  channel. Give the channel room for every entry, such as a capacity of
  `int::max_safe`, so that a send never waits.
- Provide the logger around `body` with `context::provide(log::logger, …)`.
  Once `provide` has returned, nothing holds the logger, so the channel's
  `Sender` is gone with it. Then `channel::to_list` gets every entry and stops.
