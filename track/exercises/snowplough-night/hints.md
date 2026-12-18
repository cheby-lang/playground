# Hints

## General

- A `case` with one arm per variant turns a heading. Turning right is
  turning left three times, but writing both out is clearer.
- `ahead` takes the position apart with `let (x, y) = position`.
- `cheby doc string::to_graphemes` splits a program into characters, and
  `cheby doc list::enumerate` numbers them.
- `list::try_map` stops at the first error, but a program has spaces to
  skip. A recursion over the numbered characters, or `list::try_fold`, can
  do both.
- `case command { … }` in `step`, with `guard` statements for the edges of
  the town and the cars: `cheby doc list::contains`.
- Record updates keep `step` short: `Plough { ..plough, heading: … }`.
- Write a small helper that clears a corner unless it is cleared already.
- `run` is `parse` followed by `list::try_fold`, chained with
  `use commands <- result::try(…)`.
