# Hints

## General

- Each part is a function of a few lines. Write them in order: the later ones
  can call the earlier ones.
- `int::min` and `int::max` from `std::int` pick the smaller and the
  larger of two numbers.
- A hole in a string holds a name only, so name each piece with `let` before
  you build a line of text.

## Score names

- Check for a hole in one first, then look at the difference from par.
- A `case` on the difference with literal patterns works well, with a guard
  for "3 or more under".

## Picking up

- The counted strokes are the strokes, but at most 7.

## Points

- Compute the points without the floor of 0 first, then apply it.
- The bonus is a separate `case` on the strokes.

## The card

- A small helper that writes `1 stroke` or `n strokes` saves repeating
  yourself for points.

## Handicaps

- `float::round` returns `Ok(n)`, or `Err(Nil)` for NaN.
