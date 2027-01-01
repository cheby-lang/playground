# Instructions

Ottoline has been knitting the same scarf for eleven years. It has no last row,
because she never decided on one. Her grandchildren want to know what it will
look like further on, and they have asked you for a program that can plan as
many rows as they like.

The scarf gets wider as it grows, and its colors repeat.

## 1. The stripes

Write `stripes`. It returns the colors of the first `amount` stripes, when the
list of colors starts again after its last one.

```text
stripes(["red", "gold", "green"], 5)
// => ["red", "gold", "green", "red", "gold"]
```

## 2. The rows

Write `rows`. It returns a sequence with the number of stitches in each row.
The first row has `first` stitches, each row after it has two more, and there is
no last row.

```text
rows(10)
// => a sequence of 10, 12, 14, 16, and so on
```

## 3. The first wide row

A bear would like to borrow the scarf, but only the part that is wide enough.
Write `first_wide_row`. It returns the number of the first row that has at least
`width` stitches, together with its stitches. Row numbers start at 1.

```text
first_wide_row(10, 15)
// => Some((4, 16))
```

## 4. Enough yarn?

One stitch takes one loop of yarn. Write `finished_rows`. It returns how many
whole rows Ottoline can knit, from the first row on, with `yarn` loops.

```text
finished_rows(10, 40)
// => 3, since 10 + 12 + 14 is 36 and the next row needs 16 more
```

## 5. The plan

Each row is one stripe. Write `plan`. It returns a sequence with the color and
the stitches of every row, without end.

```text
plan(["red", "gold"], 10)
// => a sequence of ("red", 10), ("gold", 12), ("red", 14), and so on
```

## 6. Dropped stitches

The moths have visited. An inspector looks at the stripes from the first one
on, and charges for every stripe they look at. Write `flaws`. It returns the
positions of the first `amount` stripes with a flaw, counting from 0, and it
must not look at any stripe after those.

```text
flaws(["ok", "hole", "ok", "hole", "hole"], fn(s) { s == "hole" }, 2)
// => [1, 3], and the last stripe was never looked at
```
