# Starlight Arcade

The Starlight Arcade on the pier still runs its 1983 cabinet, _Comet
Courier_, and the cabinet still has 4 kilobytes of memory. Its sprites only fit
because each row is stored squeezed: `"....####"` is kept as four `.` and four
`#`. The squeezer chip has died, and Dot, who runs the arcade, found a drawer
full of replacement squeezers. Most of them are broken in ways that only show
on some rows.

A sprite row is a `String` of pixels from the palette `.#+o`: background,
wall, star and coin. A `Run` is a count of equal pixels.

## 1. Squeeze and expand

Write `encode`, which squeezes a row into runs of equal neighbouring pixels,
and `decode`, which expands runs back into a row.

```text
encode("..##.")
// [Run { count: 2, pixel: "." }, Run { count: 2, pixel: "#" }, Run { count: 1, pixel: "." }]
decode([Run { count: 3, pixel: "o" }])
// "ooo"
```

An empty row has no runs.

## 2. A generator of rows

Dot wants to test the drawer's squeezers on rows like the real sprites. Write
`rows`, a generator of sprite rows:

- every pixel is from `palette`,
- a row is at most 32 pixels long, and may be empty,
- a row is made of runs of 1 to 12 equal pixels, so that long runs come up
  often, as they do in the sprites.

The tests look at 300 rows of your generator, and expect to find empty rows,
short rows, rows of 24 pixels or more, runs of 10 or more, and every pixel of
the palette.

## 3. Round trips

Write the property `round_trips`. It takes a squeezer and an expander, and
checks on the rows of your generator that expanding a squeezed row gives the
row back.

The tests run your property on a right pair, which it must pass, and on three
broken ones from the drawer, each of which it must fail: one keeps only the
last digit of each count, one forgets the last run of a row, and one expands
each run a pixel short. A property can only catch a bug that its generator
reaches.

## 4. Compact runs

Some squeezers in the drawer round-trip perfectly and still waste memory.
Write the property `compact`, which checks a squeezer on the rows of your
generator: every run has a count above zero, and no two neighbouring runs have
the same pixel.

Write it with `property::check` and `property::draw`, and label each case by
its shape, `"empty"`, `"one run"` or `"several runs"`, to see what your
generator draws. It must pass a right squeezer, and fail one that never merges
pixels, one that splits runs longer than 9, and one that squeezes an empty row
into a run of 0 pixels.

Finally, add a test to `src/sprite.cheby` that runs both properties on your
own `encode` and `decode`.
