# Lunar Greenhouse

Under the dome of Shackleton Base grows the only fresh food on the Moon. Ines,
the base's gardener, keeps her plants in a catalogue of plain text, one plant
per line, and plans every sowing on a calculator that is older than she is.

```text
# leafy
Moon basil; 30; 2
Dust lettuce; 45; 3

# roots
Crater radish; 25; 1
```

Each line names a plant, the days it needs from sowing to harvest, and the
litres of water it drinks each day. Blank lines and lines that start with `#`
are only for Ines.

You will write her a package of two modules. `plants` knows about one plant
at a time, and `planner` works with the whole catalogue. The tests live in a
third module, `planner_test`, so they can call every item that is not
`priv`.

## 1. Know a plant

In `src/plants.cheby`, write `water_needed`, the litres that a plant drinks in
a number of days, and `harvest_day`, the day on which a plant sown on a given
day is ready.

```text
plants::water_needed(basil, 10)  // 20
plants::harvest_day(basil, 5)    // 35
```

## 2. Read a line of the catalogue

Still in `plants`, write `parse`, which reads one line into a `Plant`. The
three fields are separated by `;`, and spaces around a field do not count.
Each problem has its own message, and the problems are checked in this
order:

| Problem                             | Result                             |
| ----------------------------------- | ---------------------------------- |
| not exactly three fields            | `Err("expected 3 fields: <line>")` |
| an empty name                       | `Err("missing name: <line>")`      |
| a number that is not a whole number | `Err("not a number: <field>")`     |
| a number that is 0 or less          | `Err("not positive: <field>")`     |

`<line>` is the whole line as it was given, and `<field>` is the field
without the spaces around it. The days are read before the litres.

Both numbers are read the same way, so write that once, as a helper. Nothing
outside `plants` needs it: make it `priv`.

## 3. A calendar of harvests

Now open `src/planner.cheby`. It has no imports yet: add the ones you need,
with the standard library's first and this package's `plants` in a block of
its own.

Write `harvest_calendar`, which takes the lines of the catalogue and the day
on which every plant is sown. It skips the blank lines and the `#` lines,
reads the other lines with `plants::parse`, and gives one entry
`"day <d>: <name>"` per plant, sorted by harvest day and, on the same day, by
name. When some lines cannot be read, the result is the error of the first
of them.

```text
planner::harvest_calendar(["Mint; 10; 1", "# herbs", "Aster; 5; 1"], 1)
// Ok(["day 6: Aster", "day 11: Mint"])
```

Reading the catalogue is a job of the planner. The next task needs it too, so
give it a `priv` function of its own.

## 4. Enough water?

The tank under the greenhouse holds 900 litres. Set the constant
`tank_litres` to that.

Write `water_bill`, the litres that all the plants of the catalogue drink in a
number of days, and `fits_tank`, whether one full tank lasts them that long.
Both give the error of the first bad line, as `harvest_calendar` does.
