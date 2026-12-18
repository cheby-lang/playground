# Summit Log

Hazel is hiking the High Crest Trail, all 250 kilometres of it. Her watch
records the altitude, in metres, at every kilometre, so a day's hike is a
list such as:

```text
[1200, 1350, 1300, 1600, 1600, 1450]
```

Every evening at the hut she wants a few numbers about the day. Her watch
cannot do maths, but it runs Cheby. Write each function with recursion,
not with `std::list`.

The watch is a bit eager: on some days it takes a reading at every step
instead, 100,000 of them, and the tests try those too. Make sure your recursion does not
grow the stack.

## 1. Count the readings

Write `count_readings`, which returns how many readings a day has.

## 2. Total climb

Hazel's legs only care about the going up. Write `total_climb`, which adds
up every rise from one reading to the next and ignores the descents:

```text
total_climb([1200, 1350, 1300, 1600, 1600, 1450])  // 150 + 300 = 450
```

## 3. Peaks

A peak is a reading that is higher than both the reading before it and
the reading after it. The first and the last readings are never peaks,
because one of their neighbours is unknown. Write `peaks`, which counts the
peaks of a day.

```text
peaks([1200, 1350, 1300, 1600, 1600, 1450])  // 1: only the 1350
```

The two readings of 1600 are not peaks, because neither is higher than the
other.

## 4. Smooth the curve

The watch's readings jump about in the wind. Write `smooth`, which returns
the average of each pair of neighbouring readings, rounded towards zero
the way `/` rounds. A day of `n` readings smooths to `n - 1` averages, and
a day of fewer than two readings to none.

```text
smooth([100, 200, 250])  // [150, 225]
```

## 5. The longest climb

Write `longest_climb`, which finds the longest stretch of the day that
went up at every step, and returns how many steps it had. A step that
stays level or goes down ends a stretch.

```text
longest_climb([10, 20, 30, 25, 30, 40, 50, 50])  // 3: 25, 30, 40, 50
```
