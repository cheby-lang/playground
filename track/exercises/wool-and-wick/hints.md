# Hints

## General

- `cheby doc string::pad_start` gives the pence their leading zero.
- `list::find` looks a product up, and `option::to_result` turns a missing
  one into an error.
- `combine` is a fold that carries the combined basket so far. For each
  line, either add to an existing line or push a new one: `list::any`,
  `list::map` and `list::push` are enough.
- `list::try_fold` adds up the subtotal and stops at the first error.
  `guard` statements check the empty basket and the stock.
- `use x <- result::try(…)` chains the steps of `checkout`. Taking stock
  out is a `list::map` over the shelf with a record update inside.
- `cheby doc list::sort_with` sorts stably, and `cheby doc int::compare`
  compares two numbers.
