# Hints

## Task 1

- `list::fold` with `duration::zero` as the start. `duration::add` already is
  a function of two spans, so you can pass it as it is.

## Task 2

- `duration::sub` may give a negative span. `duration::max` picks the longer of
  two spans.

## Task 3

- `duration::to_seconds` gives whole seconds. Divide by 60 for whole minutes,
  then use `/` and `%` to split the minutes into hours and the rest.
- A `case` on `rest < 10` decides whether the minutes need a leading zero.
  `string::pad_start` can do it too.

## Task 4

- `time::parse` reads an RFC 3339 time, `time::add` moves it, and `time::show`
  writes it in UTC.

## Task 5

- `time::now()` reads the clock in context. Bind `time::show` of it to a name
  before you interpolate it.

## Task 6

- Read `time::monotonic()` before you call the experiment, and pass that reading
  to `time::elapsed` after.

## Task 7

- Look up `cheby doc fiber::timeout`. Its error is `fiber::TimedOut` or
  `fiber::Panicked(failure)`.
- `fiber::raise(failure)` panics again with the same message.

## Task 8

- Turn each station into a function with no parameters that sleeps with
  `time::sleep` and then returns the name.
- Look up `cheby doc fiber::race`. Its `Ok` already holds an `Option`.
