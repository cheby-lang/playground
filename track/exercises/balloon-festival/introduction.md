# Floats

`Int` holds whole numbers. For everything in between, such as 1.5 litres or
the 3.14159… of a circle, Cheby has `Float`, a number with a fractional part.

## Float literals

A `Float` literal has digits on both sides of its point:

```cheby
const half: Float = 0.5

const two: Float = 2.0

const thousand: Float = 1.5e3

test "float literals" {
  assert half + half == 1.0
  assert two * 2.0 == 4.0
  assert thousand == 1500.0
}
```

`2.0` is a `Float` and `2` is an `Int`: they are different types. `2.` and
`.5` are not numbers at all. `1.5e3` means 1.5 × 10³.

## Arithmetic

`+`, `-`, `*`, `/` and `%` work on floats as they do on whole numbers,
except that `/` keeps the fraction:

```cheby
test "float arithmetic" {
  assert 7.0 / 2.0 == 3.5
  assert 7.5 % 2.0 == 1.5
  assert -(1.5) * 2.0 == -3.0
}
```

Both sides of an operator must have the same type. Cheby never turns an `Int`
into a `Float` behind your back, so `x * n`, with a `Float` `x` and an
`Int` `n`, is an error:

```text
error[E0047]: mismatched types
   |
22 |   x * n
   |   -   ^ expected `{float}`, found `Int`
   |   |
   |   the left operand of `*` has type `{float}`
```

## From Int to Float

`float::from_int` turns an `Int` into a `Float`:

```cheby
import std::float

fn average(total: Int, count: Int) -> Float {
  float::from_int(total) / float::from_int(count)
}

test "an average with a fraction" {
  assert average(7, 2) == 3.5
}
```

## From Float to Int

Going the other way loses the fraction, so you choose how to round:

| Function          | Rounds                                | `2.5` | `-2.5` | `2.4` |
| ----------------- | ------------------------------------- | ----- | ------ | ----- |
| `float::round`    | to the nearest, halves away from zero | `3`   | `-3`   | `2`   |
| `float::floor`    | down                                  | `2`   | `-3`   | `2`   |
| `float::ceil`     | up                                    | `3`   | `-2`   | `3`   |
| `float::truncate` | toward zero                           | `2`   | `-2`   | `2`   |

Some floats have no whole number: infinity, for example, which a later
section shows. So these functions do not return an `Int` directly. They
return a `Result`: either `Ok(n)` with the whole number `n`, or `Err(Nil)`
when there is none. A later lesson is all about `Result`. For now, take it
apart with `case`, whose patterns can look inside: `Ok(n)` fits an `Ok` and
binds its number to `n`.

```cheby
import std::float

fn whole_minutes(seconds: Float) -> Int {
  case float::floor(seconds / 60.0) {
    Ok(minutes) => minutes
    Err(_) => 0
  }
}

test "rounding down to whole minutes" {
  assert whole_minutes(150.0) == 2
  assert whole_minutes(59.9) == 0
}
```

`result::unwrap_or` from `std::result` says the same in one call:
`result::unwrap_or(float::floor(x), 0)`.

## Floats as text

A hole in a string shows a float with its point, even when the fraction is
zero, and `float::to_fixed` shows a set number of decimals:

```cheby
import std::float

fn receipt(price: Float) -> String {
  let shown = float::to_fixed(price, 2)
  "{price} costs {shown}"
}

test "floats as text" {
  assert receipt(2.0) == "2.0 costs 2.00"
  assert receipt(0.125) == "0.125 costs 0.13"
}
```

## Close, but not equal

A `Float` has about 16 significant digits, and most decimal fractions,
such as `0.1`, are stored as the nearest number that the computer can hold.
Small errors creep in:

```cheby
import std::float

fn close(a: Float, b: Float) -> Bool {
  float::abs(a - b) < 1.0e-9
}

test "0.1 + 0.2" {
  assert 0.1 + 0.2 != 0.3
  assert close(0.1 + 0.2, 0.3)
}
```

When a result comes from such fractions, compare it with a small tolerance,
as `close` does, instead of with `==`. Halves, quarters and other fractions
whose denominator is a power of two are exact.

## Infinity and NaN

Arithmetic on floats never panics. Dividing by zero gives infinity, and a
calculation with no answer, such as `0.0 / 0.0`, gives NaN, "not a number":

```cheby
import std::float

test "special values" {
  assert 1.0 / 0.0 == float::infinity
  assert float::is_nan(0.0 / 0.0)
  assert float::is_finite(1.0e300)
  assert float::round(float::infinity) == Err(Nil)
}
```

So when a division could be by zero, check the divisor yourself before you
divide.

## Patterns and floats

A `case` cannot use float literals as patterns. Use a guard instead:

```cheby
fn label(x: Float) -> String {
  case x {
    v when v == 0.0 => "zero"
    v when v < 0.0 => "negative"
    _ => "positive"
  }
}

test "guards on floats" {
  assert label(0.0) == "zero"
  assert label(-0.5) == "negative"
}
```

## More of `std::float`

```cheby
import std::float

test "a few functions of std::float" {
  assert float::sqrt(16.0) == 4.0
  assert float::pow(2.0, 10.0) == 1024.0
  assert float::abs(-2.5) == 2.5
  assert float::max(1.5, 4.0) == 4.0
  assert float::clamp(12.0, 0.0, 10.0) == 10.0
  assert float::pi > 3.14
}
```

Run `cheby doc std::float` to see them all, including `sin`, `cos`, `ln`
and `exp`.

## Summary

- `Float` is a number with a fraction. Its literals have digits on both
  sides of the point: `0.5`, `2.0`, `1.5e3`.
- `+`, `-`, `*`, `/` and `%` need two floats. `/` keeps the fraction.
- `float::from_int` makes a `Float` of an `Int`. `float::round`,
  `floor`, `ceil` and `truncate` go back, and return `Ok(n)` or
  `Err(Nil)`, which `case` takes apart.
- `float::to_fixed` shows a set number of decimals.
- Float results are often a tiny bit off: compare them with a tolerance.
- Division by zero gives infinity or NaN, never a panic.
- There are no float patterns: use guards.
