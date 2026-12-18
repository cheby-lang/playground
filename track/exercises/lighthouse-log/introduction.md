# Logging

A log is a program's diary: what it did, when, and what went wrong. Printing
lines with `io::println` is a start, but a real log needs more. Some entries
matter more than others, a reader wants to filter them, and a machine wants to
read them too. `std::log` writes **leveled**, **structured** logs.

## Levels

Every log entry, a **record**, has one of four levels, from the least to the
most severe: `log::Debug`, `log::Info`, `log::Warn` and `log::Error`. There
is a function for each:

```cheby
import std::log

fn main() {
  log::debug("checking the lamp")
  log::info("lamp lit")
  log::warn("fog is coming in")
  log::error("the foghorn is broken")
}
```

The default logger writes each record as a line on standard error, and drops
`Debug` records. A line looks like this:

```text
2031-04-12T19:30:00.123Z WARN src/main.cheby:5:3: fog is coming in
```

It has the time, the level, the place in the code where the record was
written, and the message. You do not pass the place: the compiler fills it in.

## Fields

A message for people is not enough when a machine must find "every warning
about wind over 40 knots". So a record also has **fields**, names with values.
Each level's function has a `_with` form, such as `log::warn_with`, that takes
a list of them:

```cheby
import std::log

fn main() {
  log::warn_with("strong wind", [
    log::int("knots", 42),
    log::field("direction", "NW"),
    log::bool("gusts", True),
  ])
}
```

This writes `… WARN …: strong wind knots=42 direction=NW gusts=True`.
`log::int`, `log::float` and `log::bool` make fields of numbers and flags.
`log::field` takes any value that has a `show` function, such as a `String`.
`log::inspect` takes any value at all and writes its debug form.

## Scoped fields

Often many records share a field: the id of the request being served, the
name of the batch being imported. `log::with_fields(fields, body)` adds fields
to every record that `body` writes, however deep:

```cheby
import std::log

fn open_shutters() {
  log::info("shutters open")
}

fn main() {
  use <- log::with_fields([log::field("tower", "north")])
  log::info("watch begins")
  open_shutters()
}
```

Both records end with `tower=north`. Scoped fields live in the context, so the
fibers spawned inside `body` have them too.

## Loggers

The **logger** in the context key `log::logger` decides where records go.
Provide another logger to change that for everything that runs during the
call:

| Logger                              | What it does                                         |
| ----------------------------------- | ---------------------------------------------------- |
| `log::text_logger(level)`           | writes text lines at `level` and above               |
| `log::json_logger(level)`           | writes one JSON object per line instead              |
| `log::custom_logger(level, handle)` | calls `handle` with each record at `level` and above |
| `log::silent_logger()`              | drops everything                                     |

```cheby
import std::context
import std::log

fn main() {
  use <- context::provide(log::logger, log::text_logger(log::Debug))
  log::debug("now debug records are written too")
}
```

Building a message can cost time. `log::debug_lazy(build)` and the like take
a function that builds the message, and call it only when the logger keeps the
record.

## Records

A logger gets each record as a `log::Record`, a record type with the fields
`timestamp`, `level`, `location`, `message` and `fields`. A few functions
read them:

- `log::show(level)` gives `debug`, `info`, `warn` or `error`.
- `log::field_name(field)` and `log::field_value(field)` give a field's name
  and its value as text.
- `log::text_line(record)` and `log::json_line(record)` give the line that the
  built-in loggers write.
- Levels compare: `record.level >= log::Warn` holds for warnings and errors.

## Testing logs

`log::capture(body)` runs `body` with a logger that keeps every record, of
every level, and returns `body`'s value with the records in order. With a fixed
clock, even the times are known:

```cheby
import std::context
import std::duration
import std::list
import std::log
import std::time

fn light(lamps: Int) {
  log::info_with("lamps lit", [log::int("count", lamps)])
}

test "what was logged" {
  let dusk = time::from_unix(duration::hours(18))
  use <- context::provide(time::clock, time::fixed_clock(dusk))
  let (_, records) = log::capture(fn() { light(3) })
  let assert [record] = records
  assert record.level == log::Info
  assert record.message == "lamps lit"
  assert time::show(record.timestamp) == "1970-01-01T18:00:00Z"
  let fields = list::map(record.fields, fn(f) { (log::field_name(f), log::field_value(f)) })
  assert fields == [("count", "3")]
}
```

## Summary

- `log::debug`, `info`, `warn` and `error` write a record at their level;
  the `_with` forms add fields, made with `log::int`, `float`, `bool`,
  `field` and `inspect`.
- `log::with_fields` adds fields to every record of a block.
- The logger in `log::logger` decides where records go and which levels it
  keeps: text, JSON, a function of your own, or nothing.
- A `log::Record` has a timestamp, a level, a location, a message and fields.
- `log::capture` collects records for a test; a fixed clock fixes their times.
