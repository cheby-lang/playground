# Snail Derby

Every spring the village of Mossbottom lines up its fastest snails on a
plank of wet slate for the Snail Derby. A referee with a ruler and a
stopwatch writes down how far each snail crawls in each minute of the
race, in whole centimetres. The list of one snail's minutes is its
**crawl log**: `[3, 0, 5, 2]` means three centimetres in the first minute,
a nap in the second, a burst of five in the third and two in the fourth.

The referee has asked you to write the functions of the results board, in
`src/derby.cheby`.

## 1. Measure a log

Write `minutes_raced`, which returns how many minutes a crawl log covers,
and `total_distance`, which returns how many centimetres the snail crawled
in all.

```cheby
assert derby::minutes_raced([3, 0, 5, 2]) == 4
assert derby::total_distance([3, 0, 5, 2]) == 10
```

## 2. Look up a minute

The crowd wants to know the snail's best minute. Write `best_minute`, which
returns the largest distance in the log, or `None` for an empty log.

The referee numbers the minutes from 1, as people do. Write `minute`,
which returns the distance of the minute with the given number, or `None`
when the log has no such minute.

```cheby
assert derby::best_minute([3, 0, 5, 2]) == Some(5)
assert derby::minute([3, 0, 5, 2], 1) == Some(3)
assert derby::minute([3, 0, 5, 2], 0) == None
```

## 3. Build logs

Each snail runs in a lane, and the lanes are numbered from 1. Write
`lane_numbers`, which returns the numbers of the lanes for the given number
of snails. With no snails there are no lanes.

Write `record`, which adds the distance of one more minute to the end of a
log.

After the race, the slow-motion replay shows the race backwards. Write
`replay`, which returns the log with the last minute first.

```cheby
assert derby::lane_numbers(3) == [1, 2, 3]
assert derby::record([3, 0], 5) == [3, 0, 5]
assert derby::replay([3, 0, 5]) == [5, 0, 3]
```

## 4. Ask questions about a log

A minute of `0` centimetres means the snail took a nap. A minute of `5`
centimetres or more is a sprint.

- `napped` tells whether the snail napped at least once.
- `sprints` returns the number of sprints.
- `awake_minutes` returns the log without the naps.

```cheby
assert derby::napped([3, 0, 5, 2])
assert derby::sprints([3, 6, 5, 2]) == 2
assert derby::awake_minutes([3, 0, 5, 0]) == [3, 5]
```

## 5. Follow the race

Write `progress`, which returns how far the snail had crawled at the end
of each minute.

The finish line is some centimetres from the start, always at least one.
Write `finish_minute`, which returns the number of the first minute,
counted from 1, by the end of which the snail had reached or passed the
finish line. It returns `None` when the snail never got there.

```cheby
assert derby::progress([3, 0, 5, 2]) == [3, 3, 8, 10]
assert derby::finish_minute([3, 0, 5, 2], 8) == Some(3)
assert derby::finish_minute([3, 0, 5, 2], 11) == None
```

## 6. Find the longest nap

The prize for the sleepiest snail goes to the longest nap: the most
minutes of `0` in a row. Write `longest_nap`, which returns that number of
minutes, or `0` when the snail never napped.

```cheby
assert derby::longest_nap([0, 3, 0, 0, 2, 0]) == 2
assert derby::longest_nap([4, 4]) == 0
```
