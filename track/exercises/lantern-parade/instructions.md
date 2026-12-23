# Instructions

On the longest night of the year, the town of Tindermoor walks up the hill with paper lanterns.
Oskar, who has carried the first lantern for fifty years, now has electric ones, each with a
brightness from 0 to 100. Last year a lantern was told to shine at 1000. It did, for a moment.

This year the numbers shall know their own limits.

## 1. The brightness

The alias `Brightness` stands for any `Int` so far. Give it a condition: from 0 to 100, both
included, with the message `a brightness is from 0 to 100`.

Then write `describe`, which gives `"off"` for 0, `"dim"` below 50 and `"bright"` from 50 on.
Its parameter is a `Brightness`, so it need not think about any other number.

```text
describe(20)    // "dim"
describe(1000)  // panics: precondition failed: a brightness is from 0 to 100
```

## 2. Brighter

Write `brighten`, which adds `by` to a brightness. A lantern that is as bright as it can be
stays at 100, and `by` may be negative, down to 0. The result is a `Brightness` again: if you
forget one of the ends, the alias tells you.

## 3. A lantern

A `Lantern` has the name of the one who carries it, and a brightness. Its field is still an
`Int`. Change the type of the field, so that no lantern can be built with a wrong brightness.

Then write `shine`, which gives a lantern that is brighter by `by`.

## 4. A row

Lanterns walk in rows, and an empty row is no row. Give the alias `Row<T>`, which stands for a
`List<T>`, the condition that it holds at least one item, with the message
`a row has a lantern`.

Then write `average`, which gives the average brightness of a row, rounded down. Its parameter
has the type `Row<Brightness>`, so there is always something to divide by.

```text
average([20, 60, 70])  // 50
average([])            // panics: precondition failed: a row has a lantern
```

## 5. The order form

The children of Tindermoor write the brightness that they want on a form, and children write all
sorts of things. That is no bug. Write `read_brightness`, which gives `Ok` with the brightness, or
`Err("no such brightness: <text>")` with the text as it was written.
