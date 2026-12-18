# Hints

## General

- A `case` with no subject tries conditions in order:
  `case { last <= first => … }`.
- The overlap of two stays starts at the later `first` and ends at the earlier
  `last`: `int::max` and `int::min`. It is a real stay only when it has a
  night.
- `without` can build the part before the overlap and the part after it, and
  keep those that have nights.
- In `calendar.cheby`, import the module, `import moon_hotel::stay`, to call
  `stay::overlap`. That is why the stub's parameters are named `wanted` and
  `freed`: a parameter cannot reuse the name of an imported module.
- `list::find_map` finds the first booked stay that overlaps the wanted one,
  and its overlap starts at the first taken night.
- `list::flat_map` with `stay::without` cancels: each stay becomes what is
  left of it.
- `free_stays` is the whole year with every booked stay taken out, one after
  another: a `list::fold` over the stays, starting from
  `[Stay { first: 1, last: 367 }]`.
- When a property fails, the report shows the requests it drew. Replay them by
  hand with a few `calendar::book` calls in a test of your own.
