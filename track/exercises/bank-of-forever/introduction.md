# Big integers

An `Int` stops somewhere. Natively it holds 64 bits, up to 9,223,372,036,854,775,807. In
JavaScript, where this playground runs, it stops at 9,007,199,254,740,991. Past the end,
arithmetic panics with `integer overflow`. `I64` and `U64` are exact everywhere but stop at
64 bits too.

Some numbers are simply bigger: the factorial of 30, a cryptographic key, the number of ways
to shuffle a deck of cards, or interest compounded over a thousand years. For them there is
`std::bigint` and its type `BigInt`, an integer of any size.

## Making a `BigInt`

There are no `BigInt` literals. You make one from another integer, or from text:

```cheby
import std::bigint

test "three ways to get a BigInt" {
  let small = bigint::from_int(42)
  let wide = bigint::from_u64(18_446_744_073_709_551_615)
  let assert Ok(huge) = bigint::parse("123456789012345678901234567890")
  assert bigint::show(small) == "42"
  assert "{wide}" == "18446744073709551615"
  assert "{huge}" == "123456789012345678901234567890"
}
```

`bigint::parse` reads an optional `-` and decimal digits, and gives `Err(Nil)` for anything
else, including an empty string. `parse_base` reads other bases, and `find_all` picks every
number out of a text.

Every integer type converts to `BigInt` with a `from_` function, and the conversion never
fails, because every integer fits.

## Arithmetic

`BigInt` has the usual operators. Its module declares `add`, `sub`, `mul`, `div`, `rem`,
`neg` and `compare`, and that is what lets `+`, `-`, `*`, `/`, `%`, unary `-`, `<` and the
other comparisons work on it, as they do on numbers. A later lesson explains how.

```cheby
import std::bigint

/// `n!`, the product of the numbers from 1 to `n`.
fn factorial(n: Int) -> bigint::BigInt {
  case n <= 1 {
    True => bigint::from_int(1)
    False => bigint::from_int(n) * factorial(n - 1)
  }
}

test "factorials grow fast" {
  assert bigint::show(factorial(5)) == "120"
  assert bigint::show(factorial(25)) == "15511210043330985984000000"
}
```

Both sides of an operator must be `BigInt`s: `factorial(5) * 2` does not compile, because
`2` is a literal and there are no `BigInt` literals. Write `bigint::from_int(2)`.

Division truncates toward zero and `%` keeps the sign of the left side, as for `Int`. A
zero divisor panics, unless you use `checked_div` or `checked_rem`, which return `Err(Nil)`.
`floor_div` and `modulo` round toward negative infinity instead. `pow`, `abs`, `gcd`,
`lcm`, `min` and `max` are there too, and `list::sum` and `list::sort` work on lists of
`BigInt`s:

```cheby
import std::bigint
import std::list

test "a list of big numbers" {
  let two = bigint::from_int(2)
  let numbers = [bigint::pow(two, 100), two, bigint::neg(two)]
  assert list::sort(numbers) == [bigint::neg(two), two, bigint::pow(two, 100)]
  let total = list::sum(numbers, bigint::from_int(0))
  assert total == bigint::pow(two, 100)
}
```

`==` compares values, as everywhere in Cheby, so two `BigInt`s with the same value are equal
however they were computed.

## Text and digits

`bigint::show`, and `{n}` in a string, write the number in decimal. `to_base` writes it in
another base, and `to_digits` gives the decimal digits of its absolute value as a list of
`Int`s:

```cheby
import std::bigint

test "digits" {
  let n = bigint::pow(bigint::from_int(2), 70)
  assert bigint::to_digits(bigint::from_int(-120)) == [1, 2, 0]
  assert bigint::to_base(n, 16) == Ok("400000000000000000")
}
```

## Back to smaller integers

Converting back can fail, so it gives a `Result`: `int::from_bigint`, `i64::from_bigint`
and `u64::from_bigint`.

```cheby
import std::bigint
import std::int

test "back to an Int" {
  assert int::from_bigint(bigint::from_int(1_000)) == Ok(1_000)
  let enormous = bigint::pow(bigint::from_int(10), 30)
  assert int::from_bigint(enormous) == Err(Nil)
}
```

One caution for JavaScript: an `Int` there is smaller than a native `Int`, and a value from
2⁵³ up to 2⁶³ currently makes `int::from_bigint` panic instead of returning `Err`. When a
program must run in a browser, compare with `int::max_safe` and `int::min_safe` first, which
are the limits of an `Int` on every target.

## When to use it

`BigInt` is slower than `Int`, since every operation must handle numbers of any size. Use
`Int` for counts, indexes and everyday arithmetic, and `BigInt` when the numbers can really
outgrow 64 bits. A `BigInt` that holds a small number is stored compactly, so small values
cost little.

## Summary

- `bigint::BigInt` is an integer of any size.
- Make one with `bigint::from_int` and the other `from_` functions, or read one with
  `bigint::parse`. There are no `BigInt` literals.
- `+`, `-`, `*`, `/`, `%`, `==` and `<` work on it, and both sides must be `BigInt`s.
- `checked_div` and `checked_rem` avoid the panic of a zero divisor.
- `show`, `to_base` and `to_digits` turn it into text and digits.
- `int::from_bigint` and friends convert back and return a `Result`. In JavaScript, check
  against `int::max_safe` before converting to `Int`.
