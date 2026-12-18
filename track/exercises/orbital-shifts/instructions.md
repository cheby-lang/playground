# Instructions

The orbital station Kestrel circles the Earth every 92 minutes, so the sun
rises sixteen times a day and nobody can tell the time by looking out of the
window. The station's computer keeps every clock on board, and the crew has
asked you to write its time-keeping module.

## 1. The length of a shift

A shift is made of blocks of work. Write `shift_length`, which adds up the
blocks into one span.

```text
shift_length([duration::hours(3), duration::minutes(90), duration::hours(4)])
// => the same as duration::minutes(510)
```

## 2. Overtime

Ground control pays extra for every minute past the limit. Write `overtime`,
which returns how much longer than `limit` the crew worked, and
`duration::zero` when they worked no longer than that.

## 3. The clock face

The wall displays show spans as hours and minutes. Write `clock_face`, which
writes a span of zero or more as `<hours>h <minutes>m`, with the minutes
always in two digits. Seconds are left out, not rounded.

```text
clock_face(duration::minutes(510))
// => "8h 30m"
clock_face(duration::minutes(485))
// => "8h 05m"
```

## 4. When the shift ends

The rota writes the start of each shift as an RFC 3339 time, sometimes with
the offset of the crew member's home town. Write `shift_end`, which returns
the end of the shift as an RFC 3339 time in UTC, or `Err(Nil)` when the start
is not a time.

```text
shift_end("2031-12-31T22:00:00Z", duration::hours(8))
// => Ok("2032-01-01T06:00:00Z")
shift_end("after breakfast", duration::hours(8))
// => Err(Nil)
```

## 5. The station log

Write `log_entry`. It reads the current time from the clock in context and
puts it in square brackets before the message.

```text
log_entry("docking clamps released")
// => "[2031-04-12T06:07:00Z] docking clamps released"
```

## 6. The lab's stopwatch

The lab times its experiments. Write `measure`, which runs an experiment and
returns its result together with how long it took, on the monotonic clock.

```text
measure(fn() { 6 * 7 })
// => (42, <a very short span>)
```

## 7. Patience

The station's old computers sometimes hang. Write `with_patience`, which runs a
task and returns `Some` of its value when it finishes within `limit`, and
`None` when it takes longer. When the task panics, `with_patience` panics
with the same message: that is a problem for someone else.

## 8. Calling the ground

When the radio comes back after a blackout, the station calls every ground
station at once and talks to the first one that answers. Write `first_reply`.
It takes the ground stations, each a name and the time its answer takes, and
returns the name of the station that answers first, or `None` when there is
no station to call. To simulate a station, sleep for its time and then answer
with its name.

```text
first_reply([("Svalbard", 60 ms), ("Kourou", 1 ms), ("Canberra", 80 ms)])
// => Some("Kourou")
```
