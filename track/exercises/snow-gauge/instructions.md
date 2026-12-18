# Snow Gauge

High on Mount Brindle stands a weather hut with an automatic snow gauge.
Every hour it radios down how much snow fell in that hour, in whole
millimetres. When the gauge freezes, which happens more than anyone would
like, it sends `-1` instead. The ski school in the valley wants reports
made from these readings, and you write them in `src/gauge.cheby`.

Write each function as a pipeline.

## 1. Throw away the frozen readings

Write `valid_readings`, which returns the readings without the ones the
gauge sent while frozen: every negative reading is a frozen one.

```cheby
assert gauge::valid_readings([4, -1, 0, 12]) == [4, 0, 12]
```

## 2. Add up the snow

The ski school counts snow in centimetres. Write `total_centimetres`,
which adds up the valid readings and turns the millimetres into whole
centimetres, rounding down. Ten millimetres make one centimetre.

```cheby
assert gauge::total_centimetres([4, -1, 0, 12, 9]) == 2
```

## 3. Find the snowiest hours

Write `snowiest_hours`, which returns the largest valid readings, at most
as many as asked for, largest first.

```cheby
assert gauge::snowiest_hours([4, -1, 0, 12, 9], 2) == [12, 9]
```

## 4. Write the bulletin

The radio bulletin reads out the valid readings in order, each followed by
`mm`, with a comma and a space between them. When there is no valid
reading, the bulletin says `no snow data`.

Write `bulletin`.

```cheby
assert gauge::bulletin([4, -1, 12]) == "4mm, 12mm"
assert gauge::bulletin([-1]) == "no snow data"
```

## 5. Tame the glitches

Sometimes a gust blows snow straight into the gauge, and it reports far
more snow than can fall in an hour. Write `smoothed`, which turns every
frozen reading into `0` and lowers every reading above a limit to that
limit, keeping all the hours in order.

```cheby
assert gauge::smoothed([4, -1, 300, 12], 50) == [4, 0, 50, 12]
```

## 6. Count the powder days

The readings start at midnight and come in days of 24 hours. The last day
may not be over yet, and then it has fewer readings. A **powder day** is a
day on which the valid readings add up to at least the given number of
millimetres.

Write `powder_days`, which returns the number of powder days.

```cheby
let first_day = list::repeat(5, 24)
let second_day = list::repeat(-1, 24)
let third_day = [60, 2]
let readings = list::flatten([first_day, second_day, third_day])
assert gauge::powder_days(readings, 100) == 1
assert gauge::powder_days(readings, 50) == 2
```
