# Patterns

You have met patterns in every lesson so far: `(x, y)` takes a tuple
apart, `Ship { name, .. }` a record, `Some(n)` an option, and
`[first, ..rest]` a list. This lesson puts them together and adds the
last few forms. With them, a single `case` can say things that would take
a page of conditions in other languages.

## Patterns inside patterns

Wherever a pattern can hold a value, it can hold another pattern. They
nest as deep as the data does:

```cheby
type Weather {
  Sunny,
  Rainy(Int),
}

type Day {
  name: String,
  weather: Option<Weather>,
}

fn plan(day: Day) -> String {
  case day {
    Day { weather: None, .. } => "check the forecast"
    Day { weather: Some(Sunny), name: "Saturday" } => "beach"
    Day { weather: Some(Sunny), .. } => "a walk after work"
    Day { weather: Some(Rainy(mm)), .. } when mm > 20 => "stay in"
    Day { weather: Some(Rainy(_)), .. } => "bring an umbrella"
  }
}

test "nested patterns" {
  assert plan(Day { name: "Saturday", weather: Some(Sunny) }) == "beach"
  assert plan(Day { name: "Monday", weather: Some(Sunny) }) == "a walk after work"
  assert plan(Day { name: "Monday", weather: Some(Rainy(30)) }) == "stay in"
  assert plan(Day { name: "Monday", weather: None }) == "check the forecast"
}
```

`Some(Rainy(mm))` matches an option that holds a rainy day, and binds the
millimetres, all at once. The arms are tried in order, so put the specific
cases first and the general ones after them.

## Literal patterns

Integers and strings can appear in patterns as literal values, negative
integers included:

```cheby
fn reply(code: Int) -> String {
  case code {
    200 => "fine"
    404 => "lost"
    -1 => "unknown"
    _ => "something else"
  }
}

test "literals" {
  assert reply(404) == "lost"
  assert reply(-1) == "unknown"
  assert reply(500) == "something else"
}
```

There are no patterns for `Float` values or for ranges. Use a guard
instead: `x when x >= 0.0`, or `n when n >= 1 && n <= 9`. A `case` on
numbers or strings always needs a last arm that catches everything else,
because there are too many values to list.

## Alternatives

`|` between patterns means "this one or that one". The arm matches if any
alternative does:

```cheby
fn kind_of_day(day: String) -> String {
  case day {
    "Saturday" | "Sunday" => "weekend"
    _ => "weekday"
  }
}

fn other_than_zero(pair: (Int, Int)) -> Int {
  case pair {
    (0, n) | (n, 0) => n
    (a, b) => a * b
  }
}

test "alternatives" {
  assert kind_of_day("Sunday") == "weekend"
  assert other_than_zero((0, 7)) == 7
  assert other_than_zero((5, 0)) == 5
  assert other_than_zero((2, 3)) == 6
}
```

When the alternatives bind names, every alternative must bind the same
names with the same types, as `(0, n) | (n, 0)` does: whichever matched,
the body can use `n`.

## Naming the whole with `as`

Sometimes you want to look inside a value and also keep the value
itself. `pattern as name` matches the pattern and binds the whole
matched value to `name`:

```cheby
type Weather {
  Sunny,
  Rainy(Int),
}

/// The rainy days that had more than `limit` millimetres.
fn wet_days(days: List<Weather>, limit: Int) -> List<Weather> {
  case days {
    [] => []
    [Rainy(mm) as day, ..rest] when mm > limit => [day, ..wet_days(rest, limit)]
    [_, ..rest] => wet_days(rest, limit)
  }
}

test "as keeps the whole value" {
  assert wet_days([Rainy(5), Sunny, Rainy(30)], 10) == [Rainy(30)]
}
```

`as` applies to a whole list of alternatives, so `A | B as x` binds `x`
whichever one matched. Put parentheses around the alternatives to use
them inside another pattern, as in `[(A | B) as x, ..rest]`.

## Several subjects at once

`case a, b { … }` matches two values side by side, with one pattern for
each in every arm. It reads like a table:

```cheby
fn traffic(light: String, pedestrian_waiting: Bool) -> String {
  case light, pedestrian_waiting {
    "red", _ => "stop"
    "green", True => "slow down"
    "green", False => "go"
    _, _ => "careful"
  }
}

test "a decision table" {
  assert traffic("red", True) == "stop"
  assert traffic("green", True) == "slow down"
  assert traffic("green", False) == "go"
  assert traffic("amber", False) == "careful"
}
```

This is tidier than building a tuple just to match on it, and the
compiler checks that every combination is covered.

## The compiler is watching

For every `case`, Cheby checks two things:

- **Every value is covered.** A missing combination is a compile error,
  and the message names one, such as `Some(Rainy(_))` or `True, False`.
  Guards do not count: an arm with `when` might not match, so it never
  covers anything on its own.
- **Every arm can match.** An arm that is covered entirely by the arms
  above it is dead code, and you get a warning.

Write the arms so that both checks pass, and a whole class of bugs is
gone.

## Patterns in let

A `let` takes a pattern too, as long as the pattern cannot fail: a name,
a tuple, a record, or a type with a single variant. For a pattern that
can fail, there are three forms:

- `let assert pattern = value` panics when the pattern does not match.
  Use it only when a mismatch is a bug.
- `let guard pattern = value else { … }` runs the `else` block when the
  pattern does not match, and the `else` block's value becomes the value
  of the whole block. Otherwise the rest of the block runs, with the
  pattern's names bound.
- `guard condition else { … }` does the same for a `Bool` condition.

Together, the guards give a function a flat list of early exits:

```cheby
import std::int
import std::string

/// Reads a time such as "14:30" into minutes after midnight.
fn read_time(text: String) -> Result<Int, String> {
  let guard Some((hours_text, minutes_text)) = string::split_once(text, ":") else {
    Err("no colon in {text}")
  }
  let guard Ok(hours) = int::parse(hours_text) else {
    Err("bad hours in {text}")
  }
  let guard Ok(minutes) = int::parse(minutes_text) else {
    Err("bad minutes in {text}")
  }
  guard hours < 24 && minutes < 60 else {
    Err("no such time: {text}")
  }
  Ok(hours * 60 + minutes)
}

test "early exits" {
  assert read_time("14:30") == Ok(870)
  assert read_time("1430") == Err("no colon in 1430")
  assert read_time("ab:30") == Err("bad hours in ab:30")
  assert read_time("25:00") == Err("no such time: 25:00")
}
```

Each guard says what must hold for the rest of the function to make
sense, and what to do when it does not. Compare that with
`use x <- result::try(…)` from the lesson on results: guards suit
patterns and conditions, and `use` suits functions that return a
`Result` already. The `else` block cannot see the value that failed to
match, so when you need it, use `case` instead.

## Summary

- Patterns nest: `Some(Rainy(mm))`, `Day { weather: Some(Sunny), .. }`.
- Integer and string literals are patterns. Floats and ranges are not:
  use a guard.
- `p1 | p2` matches either pattern, and both must bind the same names.
- `pattern as name` also binds the whole matched value.
- `case a, b { … }` matches several values at once.
- The compiler checks that a `case` covers every value, and warns about
  arms that can never match.
- `let assert`, `let guard … else` and `guard … else` handle patterns and
  conditions that may fail.
