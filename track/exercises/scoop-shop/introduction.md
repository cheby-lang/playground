# Variants

A record says that a value has this field **and** that field. Very often,
though, data is one thing **or** another. The weather is sunny or cloudy
or rainy. A payment is cash or a card. A shape is a circle or a rectangle.
Cheby describes such data with a type of several **variants**.

## A choice of names

The simplest variant has no data at all, only a name. A type made of such
variants lists every value it can have:

```cheby
type Weather {
  Sunny,
  Cloudy,
  Rainy,
}

fn advice(weather: Weather) -> String {
  case weather {
    Sunny => "sunglasses"
    Cloudy => "a jacket"
    Rainy => "an umbrella"
  }
}

test "one arm for each variant" {
  assert advice(Rainy) == "an umbrella"
  assert Sunny != Cloudy
}
```

Each variant is a **constructor**: `Sunny` is a value of type `Weather`.
Variant names start with an upper-case letter, like type names.

You have used such a type already. `Bool` is a type with two variants,
`True` and `False`, which is why they are written with capitals.

## The compiler checks every case

A `case` must handle every variant. If you forget one, the program does
not compile, and the message says which variant is missing:

```text
error[E0061]: `case` does not cover every value
 --> probe.cheby:8:8
  |
8 |   case weather {
  |        ^^^^^^^ `Rainy` not covered
  |
  = help: add an arm for `Rainy`
```

This check is a gift. When you add a variant to a type later, the
compiler lists every `case` that must learn about it. A catch-all `_` arm
turns that help off, so prefer to name each variant when there are only a
few.

## Variants that carry data

A variant can hold values, in one of two shapes. A **positional** variant
lists types in parentheses, like a tuple. A **named-field** variant lists
fields in braces, like a record:

```cheby
type Weather {
  Sunny,
  Rainy(Int),
  Storm { wind: Int, thunder: Bool },
}

fn describe(weather: Weather) -> String {
  case weather {
    Sunny => "clear skies"
    Rainy(millimetres) => "{millimetres} mm of rain"
    Storm { wind, thunder: True } => "a thunderstorm with {wind} km/h winds"
    Storm { wind, .. } => "a storm with {wind} km/h winds"
  }
}

test "variants with data" {
  assert describe(Rainy(12)) == "12 mm of rain"
  assert describe(Storm { wind: 90, thunder: True }) == "a thunderstorm with 90 km/h winds"
  assert describe(Storm { wind: 60, thunder: False }) == "a storm with 60 km/h winds"
}
```

The values are built the way they look: `Rainy(12)` calls the
constructor like a function, and `Storm { wind: 90, thunder: True }`
fills in the fields like a record. In a pattern, the same shapes take
the data out again. One type can mix all three kinds of variants, as
`Weather` does here: `Sunny` has no data, `Rainy` is positional and
`Storm` has named fields.

Use a positional variant when there are one or two values whose meaning is
obvious, and named fields when there are more or when a name helps.

## Constructors are functions

A positional constructor is a function: `Rainy` takes an `Int` and returns
a `Weather`. Like any function, it can be bound to a name and called
later:

```cheby
type Weather {
  Sunny,
  Rainy(Int),
}

test "a constructor used as a function" {
  let make = Rainy
  assert make(3) == Rainy(3)
  assert make(0) != Sunny
}
```

This becomes useful in the lesson on lists, where you pass a constructor
to a function that calls it on every element.

## Variants and records together

The record types from the last lesson are simply types with one variant.
`type Point { x: Int, y: Int }` is a short way to write a type whose only
variant is called `Point` too. So everything you know about records
works inside variants: fields, punning, `..` in patterns.

A record can hold a value of a variant type, and a variant can hold a
record. A type can even hold itself, which is how chains and trees are
built:

```cheby
type Weather {
  Sunny,
  Rainy(Int),
}

/// A forecast: a day's weather, then the rest of the forecast.
type Forecast {
  Day(Weather, Forecast),
  End,
}

fn first_day(forecast: Forecast) -> String {
  case forecast {
    Day(Sunny, _) => "sunny"
    Day(Rainy(_), _) => "rainy"
    End => "no forecast"
  }
}

test "a type that holds itself" {
  let week = Day(Rainy(3), Day(Sunny, End))
  assert first_day(week) == "rainy"
  assert first_day(End) == "no forecast"
}
```

Patterns nest, too: `Day(Rainy(_), _)` matches a forecast whose first day
is rainy, whatever the amount. You will see much more of nested patterns
in a later lesson.

## Summary

- A type with several variants holds one of them: `type Weather { Sunny,
Cloudy, Rainy }`.
- A variant can hold no data (`Sunny`), positional data (`Rainy(Int)`) or
  named fields (`Storm { wind: Int, thunder: Bool }`).
- `case` takes variants apart and must cover every one. The compiler
  tells you which are missing.
- Positional constructors are functions: `Rainy` takes an `Int` and returns
  a `Weather`.
- Records are types with a single variant, and types can contain
  themselves.
