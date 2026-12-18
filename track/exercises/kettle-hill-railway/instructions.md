# Kettle Hill Railway

Every summer Sunday the Kettle Hill Railway runs its miniature steam trains
round the park: a track the width of a shoebox, engines the size of a dog, and
a timetable pinned to the ticket hut. This year the railway is going digital.
Three apprentices have each written a program to read the timetable, and each
program is wrong in its own small way. The station master, Mrs Okafor, wants
code she can trust, and a way to tell good code from bad.

Times on the timetable are written `"HH:MM"`, on a 24-hour clock.

## 1. Read a time

Write `parse_time`, which turns a time into the minutes since midnight.

- `"00:00"` is `Ok(0)` and `"23:59"` is `Ok(1439)`.
- A time is exactly two digits, a `:` and two more digits. The hours go from
  `00` to `23` and the minutes from `00` to `59`.
- Anything else, such as `"7:30"`, `"24:00"`, `"12:60"` or `"07:30:00"`, is
  `Err("bad time: <text>")`, with the text exactly as it was given.

## 2. Minutes between two times

Write `minutes_between`, the minutes from one time to another, both given in
minutes since midnight. Trains only go forward: from `23:50` to `00:10` is 20
minutes, because the night train arrives the next day. From a time to itself is
0 minutes.

## 3. Inspect a parser

Mrs Okafor wants an inspection that she can run on any parser, the
apprentices' or yours. Write `inspect_parser`, which takes a parser and
panics, through a failing `assert`, when the parser breaks any rule of task 1.
When the parser follows every rule, `inspect_parser` returns `Nil`.

The tests run your inspection on a right parser, which it must pass, and on
nine wrong ones, each of which it must reject. Every wrong parser breaks one
rule of task 1 at one of its edges, so check every rule on both sides of its
edge, and check the exact errors too.

The stub has a test, `"my parser passes my inspection"`, that runs your
inspection on your own parser. Keep it.

## 4. Inspect a gap

Write `inspect_gap` in the same way, for the rules of task 2. Six wrong
versions of `minutes_between` are waiting for it, among them one that forgets
midnight and one that is a minute short.

## 5. A whole journey

Write `journey`, the minutes from a departure to an arrival, both given as
text. When a time is bad, the result is the error of the first bad one.

Then add tests of your own to `src/timetable.cheby`. Write at least one whose
body ends with a `Result`, so that it can use `use … <- result::try(…)`.
