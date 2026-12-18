# Hints

## Task 1

- `string::to_code_points(row)` gives the pixels one by one.
- `list::fold` over the pixels can keep the runs with the last run first: a
  pixel equal to the last run's pixel grows that run, and any other pixel
  starts a new run. Reverse the list at the end.
- A record update, `Run { ..last, count: last.count + 1 }`, grows a run.
- `string::repeat(pixel, count)` and `string::join(pieces, "")` expand runs.

## Task 2

- `gen::element(first, others)` draws one pixel. `string::to_code_points`
  turns the palette into a list, which you can take apart into the first
  pixel and the others.
- `gen::list(gen::pair(gen::int_between(1, 12), pixels))` draws a list of
  runs. Expand it with `gen::map`.
- `string::slice(row, 0, 32)` cuts a row that came out too long.
- `gen::sample(rows(), 1, 20)` shows you what the generator draws.

## Task 3

- `use pixels <- property::for_all(rows())` runs the rest of the function on
  each drawn row.
- The parameters cannot be called `encode` and `decode`: those are names of
  the module's own functions, and Cheby never binds a name twice.

## Task 4

- `use <- property::check()`, then
  `let pixels = property::draw(rows())`.
- `list::all` checks every count. `list::windows(runs, 2)` gives each pair
  of neighbours as a list of two.
- `property::label` takes the label of the running case. A `case` on the
  runs, with the patterns `[]`, `[_]` and `_`, picks the label.
