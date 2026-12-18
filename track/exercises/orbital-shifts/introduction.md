# Time

Programs deal with time in three different ways, and Cheby has a type for
each:

| Type                 | What it is                                | Module               |
| -------------------- | ----------------------------------------- | -------------------- |
| `duration::Duration` | a span of time, such as 90 minutes        | `std::duration`      |
| `time::Timestamp`    | a point in time on the calendar, in UTC   | `std::time`          |
| `instant::Instant`   | a reading of a stopwatch that never jumps | `std::time::instant` |

Mixing them up is a classic source of bugs, so the types keep them apart.

## Durations

A `Duration` is a span of time, exact to the nanosecond. You make one from a
number and a unit, and you take it apart the same way:

```cheby
import std::duration

test "spans of time" {
  let lunch = duration::minutes(45)
  let nap = duration::seconds(1200)
  let both = duration::add(lunch, nap)
  assert duration::to_seconds(both) == 3900
  assert duration::to_milliseconds(duration::seconds(2)) == 2000
  assert duration::show(duration::milliseconds(1500)) == "1.5s"
}
```

- `duration::nanoseconds`, `microseconds`, `milliseconds`, `seconds`,
  `minutes` and `hours` make a span; `duration::zero` is the empty one.
- `duration::to_seconds`, `to_milliseconds` and the like go back to a
  number. They cut off what does not make a whole unit, toward zero: 1500
  milliseconds are 1 second.
- `duration::add`, `sub`, `neg` and `scale` do arithmetic. A span may be
  negative.
- `duration::compare`, `min` and `max` compare spans, and `==` works too.
- `duration::show` writes a span for people, in the largest unit that fits, up
  to seconds: `1.5s`, `100ms`.

## Timestamps

A `Timestamp` is a point on the calendar. You usually get one by reading the
clock or by parsing text written in the RFC 3339 form that the whole internet
uses:

```cheby
import std::duration
import std::time

test "points in time" {
  let assert Ok(launch) = time::parse("2031-04-12T06:07:00Z")
  let orbit = time::add(launch, duration::minutes(108))
  assert time::show(orbit) == "2031-04-12T07:55:00Z"
  assert time::compare(launch, orbit) == Less
}

test "offsets are turned into UTC" {
  let assert Ok(evening) = time::parse("2031-04-12T21:00:00+02:00")
  assert time::show(evening) == "2031-04-12T19:00:00Z"
  assert time::parse("next Tuesday") == Err(Nil)
}
```

`time::now()` reads the wall clock. `time::to_unix` and `time::from_unix`
turn a timestamp into the span since 1970-01-01T00:00:00Z and back.

## Measuring with the monotonic clock

The wall clock can jump: a computer may correct it, or someone may change it by
hand. To measure how long something took, read the **monotonic clock** instead.
It only moves forward, but its readings mean nothing on their own: only the
span between two of them does.

```cheby
import std::duration
import std::time

test "a stopwatch" {
  let start = time::monotonic()
  time::sleep(duration::milliseconds(3))
  let took = time::elapsed(start)
  assert duration::compare(took, duration::milliseconds(3)) != Less
}
```

`time::monotonic()` returns an `instant::Instant`, and `time::elapsed(start)`
gives the span from `start` to now. `time::sleep(span)` makes the calling fiber
wait for at least `span`, while other fibers run.

An `Instant` can also be a **deadline**: `instant::add(time::monotonic(),
duration::seconds(5))` is five seconds from now, `time::until(deadline)` is the
time left, and `time::sleep_until(deadline)` waits for it.

## Clocks in the context

A function that reads `time::now()` gives a different answer on every run,
which makes it hard to test. So `time::now`, `time::monotonic` and
`time::elapsed` read the clock that the context key `time::clock` holds. It is
the system's clock unless you provide another, such as a fixed one:

```cheby
import std::context
import std::duration
import std::time

fn stamp(message: String) -> String {
  let at = time::show(time::now())
  "{at} {message}"
}

test "a fixed clock" {
  let noon = time::from_unix(duration::hours(12))
  use <- context::provide(time::clock, time::fixed_clock(noon))
  assert stamp("lunch") == "1970-01-01T12:00:00Z lunch"
}
```

## Timeouts

`fiber::timeout(limit, f)` calls `f` and gives it `limit` to finish. It
returns `Ok` with `f`'s value, or one of the two errors of `fiber::Timeout`:
`fiber::TimedOut` when the time ran out first, or `fiber::Panicked(failure)`
when `f` panicked. A function that ran out of time is cancelled, along with
every fiber it started.

```cheby
import std::duration
import std::fiber
import std::time

fn slow_answer() -> Int {
  time::sleep(duration::seconds(10))
  42
}

test "a timeout" {
  assert fiber::timeout(duration::milliseconds(5), slow_answer) == Err(fiber::TimedOut)
  assert fiber::timeout(duration::seconds(1), fn() { 7 }) == Ok(7)
}
```

When you do not know how to deal with a panic, pass it on: `fiber::raise(failure)`
panics again with the same message, as if the panic had never been caught.

## Races

`fiber::race(contenders)` runs every function of a list on a fiber of its own
and returns the value of the first one to finish, in `Ok(Some(value))`. It
cancels the others. An empty list gives `Ok(None)`, and a panic gives `Err`.

```cheby
import std::duration
import std::fiber
import std::time

fn after(ms: Int, answer: String) -> fn() -> String {
  fn() {
    time::sleep(duration::milliseconds(ms))
    answer
  }
}

test "the fastest wins" {
  assert fiber::race([after(40, "tortoise"), after(1, "hare")]) == Ok(Some("hare"))
}
```

## Time in tests

Tests that sleep are slow and, when the gaps are small, flaky. A property test
helps here too: inside a case of `property::check` or `property::for_all`,
time is simulated. Each case has its own clock, which starts at
2000-01-01T00:00:00Z and only moves when a timer fires, so `time::sleep`
returns at once and the clock jumps exactly by the span:

```cheby
import std::duration
import std::property
import std::time

test "simulated time is exact" {
  use <- property::check()
  let start = time::monotonic()
  time::sleep(duration::hours(3))
  assert time::elapsed(start) == duration::hours(3)
}
```

## Summary

- `duration::Duration` is a span: make it with `duration::seconds` and the
  like, do arithmetic with `add` and `sub`, and read it back with
  `to_seconds` and the like.
- `time::Timestamp` is a point in UTC: `time::parse`, `time::show`,
  `time::add` and `time::compare`.
- `time::monotonic` and `time::elapsed` measure; `time::sleep` and
  `time::sleep_until` wait.
- `time::now` and `time::monotonic` read the clock in context; provide
  `time::fixed_clock` in tests.
- `fiber::timeout` limits how long a function may take, and `fiber::race`
  takes the first of several to finish.
- Inside a property case, time is simulated and exact.
