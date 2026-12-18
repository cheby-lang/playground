# Hints

## Task 1

- The fields of a record are read with a dot: `plant.litres_per_day`.

## Task 2

- `string::split(line, ";")` gives the fields. A `let guard` with the
  pattern `[name, days, litres]` takes apart a list of exactly three fields.
- `string::trim` removes the spaces around a field, and `string::is_empty`
  tells you whether anything is left.
- `int::parse` reads a number. A `case` on its result with a guard,
  `Ok(n) when n > 0 => …`, tells the three outcomes apart.
- `use days <- result::try(…)` stops at the first error.
- Imports go at the top of `plants.cheby`: `import std::int` and the others
  you use.

## Task 3

- The import of your own module is `import lunar_greenhouse::plants`, in a
  block after the `std` imports.
- `list::filter` drops the lines Ines writes for herself, and
  `list::try_map(lines, plants::parse)` reads the rest, stopping at the first
  error.
- `list::sort` sorts a list of tuples by their first item, then their second,
  so a list of `(day, name)` pairs sorts the way the calendar needs.

## Task 4

- Replace the constant's placeholder value:
  `pub const tank_litres: Int = 900`.
- `list::sum(xs, 0)` adds up a list of numbers.
- `fits_tank` can call `water_bill` and look at its result.
