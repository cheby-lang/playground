# Context

Some values matter to a lot of code but change rarely: the language of the
user, the id of the request being served, the clock to read the time from, the
logger to write to. Passing them as arguments through every function, even
through the many functions that only hand them on, is tedious, and every new
value changes a dozen signatures.

`std::context` lets a program **provide** a value for the duration of a call,
and lets any code that runs during that call **get** it, without the value
being passed around.

## Keys

A value in the context is named by a **key**, a `context::Key<T>`. A key is
always a constant, and it holds a default, the value you get when nobody has
provided one:

```cheby
import std::context

/// The unit that temperatures are shown in.
const unit: context::Key<String> = context::key("celsius")

test "a key gives its default" {
  assert context::get(unit) == "celsius"
}
```

When no default makes sense, `context::key_without_default()` makes a key of
type `Key<Option<T>>` whose default is `None`:

```cheby
import std::context

/// The user who is logged in, if any.
const user: context::Key<Option<String>> = context::key_without_default()

test "no user by default" {
  assert context::get(user) == None
}
```

Two keys are different keys even if they have the same type and default:
each constant is its own key.

## Providing a value

`context::provide(key, value, body)` calls `body` with the key bound to
`value`. Everything that runs during that call, however deep, gets the value:

```cheby
import std::context

const unit: context::Key<String> = context::key("celsius")

fn show_temperature(degrees: Int) -> String {
  case context::get(unit) {
    "fahrenheit" => {
      let converted = degrees * 9 / 5 + 32
      "{converted}°F"
    }
    _ => "{degrees}°C"
  }
}

fn forecast() -> List<String> {
  [show_temperature(20), show_temperature(25)]
}

test "provide reaches the code it calls" {
  assert forecast() == ["20°C", "25°C"]
  assert context::provide(unit, "fahrenheit", forecast) == ["68°F", "77°F"]
  // Once `provide` returns, the old value is back.
  assert forecast() == ["20°C", "25°C"]
}
```

`forecast` never mentions the unit, and still the temperatures follow it.

The last argument of `provide` is a function, so you can write the call more
neatly with `use`: the rest of the block becomes the body.

```cheby
import std::context

const unit: context::Key<String> = context::key("celsius")

test "provide with use" {
  use <- context::provide(unit, "kelvin")
  assert context::get(unit) == "kelvin"
}
```

Calls to `provide` nest, and the innermost one wins. When it returns, the
outer value is back:

```cheby
import std::context

const unit: context::Key<String> = context::key("celsius")

test "the innermost provide wins" {
  use <- context::provide(unit, "kelvin")
  let inner = context::provide(unit, "fahrenheit", fn() { context::get(unit) })
  assert inner == "fahrenheit"
  assert context::get(unit) == "kelvin"
}
```

## Context and fibers

Each fiber has a context of its own. A spawned fiber starts with a copy of the
context of the code that spawned it, so values you provide around a scope reach
its fibers too:

```cheby
import std::context
import std::fiber

const unit: context::Key<String> = context::key("celsius")

test "a fiber starts with its spawner's context" {
  use <- context::provide(unit, "kelvin")
  let outcome = {
    use scope <- fiber::scope()
    fiber::join(fiber::spawn(scope, fn() { context::get(unit) }))
  }
  assert outcome == Ok("kelvin")
}
```

A message sent over a channel does not carry the sender's context, though. A
worker fiber that was started before the sender provided a value reads its own
context, not the sender's.

## Capturing a context

When work must run later, or elsewhere, under the context of the code that
asked for it, take that context along as a value:

- `context::capture()` returns the calling fiber's whole context, as a
  `context::Context`.
- `context::with(captured, body)` calls `body` with `captured` in place of the
  fiber's context.
- `context::empty()` is the context where every key has its default.

```cheby
import std::context

const unit: context::Key<String> = context::key("celsius")

test "a captured context travels" {
  let captured = context::provide(unit, "kelvin", context::capture)
  // Here the unit is celsius again, but the captured context says kelvin.
  assert context::get(unit) == "celsius"
  assert context::with(captured, fn() { context::get(unit) }) == "kelvin"
}
```

## Keys of the standard library

The standard library reads a few keys itself. `time::clock` holds the clock
that `time::now` reads, and `log::logger` holds where log records go. Tests
provide a fixed clock or a collecting logger through them, as later lessons
show.

## Summary

- A `context::Key<T>` is a constant made by `context::key(default)`, or by
  `context::key_without_default()` for an `Option` whose default is `None`.
- `context::get(key)` reads the innermost value provided, or the default.
- `context::provide(key, value, body)`, usually as
  `use <- context::provide(key, value)`, binds a value while `body` runs.
- A spawned fiber starts with a copy of its spawner's context; a message over a
  channel carries none.
- `context::capture()` takes the whole context as a value, and
  `context::with(captured, body)` runs code under it.
