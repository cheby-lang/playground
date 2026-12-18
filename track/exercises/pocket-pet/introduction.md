# Fixed-width integers

`Int` is the integer you use for counting, indexing and arithmetic. Most programs need no
other. But some data comes in a fixed size: a pixel's colour is three bytes, a file format
stores a length in two bytes, a network packet holds a 32-bit checksum. For that data Cheby
has integers of a fixed width.

## The family

| Type  | Bits | Smallest                   | Largest                    |
| ----- | ---- | -------------------------- | -------------------------- |
| `I8`  | 8    | -128                       | 127                        |
| `I16` | 16   | -32,768                    | 32,767                     |
| `I32` | 32   | -2,147,483,648             | 2,147,483,647              |
| `I64` | 64   | -9,223,372,036,854,775,808 | 9,223,372,036,854,775,807  |
| `U8`  | 8    | 0                          | 255                        |
| `U16` | 16   | 0                          | 65,535                     |
| `U32` | 32   | 0                          | 4,294,967,295              |
| `U64` | 64   | 0                          | 18,446,744,073,709,551,615 |

`I` types are signed, in two's complement. `U` types are unsigned. Each type has a module
of the same name in lower case, `std::u8`, `std::i32` and so on, with its constants
`min_value` and `max_value` and its functions. `cheby doc std::u8` lists them.

The types themselves are in the prelude, so you never import a type, only its module when
you call one of its functions.

## Literals take their type from the context

A number literal has no type of its own. Cheby gives it the type that its context expects,
and `Int` when nothing says otherwise:

```cheby
const red: U8 = 255
const mask: U16 = 0xF800
const flags: U8 = 0b0000_0101
const permissions: U16 = 0o755
```

`0x` starts a hexadecimal literal, `0b` a binary one and `0o` an octal one. Underscores
separate digits for the eye and mean nothing. A literal that does not fit its type is a
compile error: `const too_big: U8 = 256` does not compile.

## No silent conversions

The two sides of an operator must have the same type. A `U8` and an `Int` cannot be
added, not even when the numbers are small. You convert one of them with a function of the
target type's module, named `<target>::from_<source>`:

```cheby
import std::int
import std::u8

/// Converting to a wider type always works and gives the value directly.
fn total(level: U8, bonus: Int) -> Int {
  int::from_u8(level) + bonus
}

/// Converting to a narrower type can fail, so it gives a `Result`.
fn as_level(n: Int) -> Result<U8, Nil> {
  u8::from_int(n)
}

test "conversions" {
  assert total(200, 100) == 300
  assert as_level(200) == Ok(200)
  assert as_level(300) == Err(Nil)
  assert as_level(-1) == Err(Nil)
}
```

A conversion is **widening** when every value of the source fits the target, like `U8` to
`Int` or `I32` to `I64`. It returns the target type. Otherwise it is **narrowing**, like
`Int` to `U8` or `I8` to `U8`, and it returns `Result<T, Nil>`.

## Overflow panics, unless you ask for something else

Arithmetic on fixed-width integers is checked, exactly like `Int`: a result that does not
fit panics with `integer overflow`. Nothing wraps around by accident. When you want another
behaviour, you say so with a function:

```cheby
import std::u8

test "three ways to add" {
  let a: U8 = 200
  let b: U8 = 100
  // `a + b` would panic: 300 does not fit in a U8.
  assert u8::checked_add(a, b) == Err(Nil)
  assert u8::checked_add(a, 50) == Ok(250)
  assert u8::wrapping_add(a, b) == 44
}
```

- `checked_add`, `checked_sub`, `checked_mul` and the others give `Err(Nil)` instead of
  panicking, so you can decide what happens.
- `wrapping_add`, `wrapping_sub`, `wrapping_mul` and `wrapping_neg` compute modulo 2⁸, 2¹⁶
  and so on, like a car's odometer rolling over from 999999 to 000000.

## Bits

The bitwise operators work on every integer type, with both sides of the same type:

| Operator | Meaning                                                   |
| -------- | --------------------------------------------------------- |
| `a & b`  | the bits set in both                                      |
| `a \| b` | the bits set in either                                    |
| `a ^ b`  | the bits set in exactly one                               |
| `a << n` | `a` times 2ⁿ, which panics when it overflows              |
| `a >> n` | shifted right, filling with the sign bit for signed types |

There is no operator that flips every bit. `a ^ 0xFF` does it for a `U8`. `!` is only for
`Bool`.

```cheby
const lamp_on: U8 = 0b0000_0001
const door_open: U8 = 0b0000_0010

fn is_set(state: U8, flag: U8) -> Bool {
  state & flag != 0
}

test "flags in a byte" {
  let state = lamp_on | door_open
  assert is_set(state, door_open)
  assert !is_set(state ^ door_open, door_open)
  assert state >> 1 == 1
}
```

The bitwise operators bind more tightly than `==` and `!=`, so `state & flag != 0` means
`(state & flag) != 0`. A shift by a negative amount, or by at least the type's width, panics.

## Reading the same bits another way

`wrapping_from_` functions keep the low bits of a value and read them as the target type,
without any check. That is how a byte from a sensor, sent in two's complement, becomes a
signed number. In two's complement, a byte from 128 to 255 stands for the number 256 below
it, so 246 stands for -10:

```cheby
import std::i8

test "the same eight bits, read two ways" {
  let raw: U8 = 0xF6
  assert raw == 246
  assert i8::wrapping_from_u8(raw) == -10
}
```

## Text

`u8::show`, and interpolation with `{n}`, write a number in decimal. `to_base` writes it in
any base from 2 to 36, and `parse` and `parse_base` read text back:

```cheby
import std::u16
import std::u8

test "numbers as text" {
  let colour: U16 = 0xF81F
  assert "{colour}" == "63519"
  assert u16::to_base(colour, 16) == Ok("f81f")
  assert u8::parse("255") == Ok(255)
  assert u8::parse("256") == Err(Nil)
  assert u8::parse_base("ff", 16) == Ok(255)
}
```

## `I64` and `U64` in JavaScript

`Int` is 64 bits wide when Cheby runs natively, but only 53 bits and a sign in JavaScript,
where this playground runs. `I64` and `U64` are always 64 bits and always exact, on every
target: in JavaScript they are `BigInt` values. Reach for them when a number can pass
9,007,199,254,740,991, such as milliseconds over centuries or a 64-bit hash. For numbers of
any size, `std::bigint` comes in a later lesson.

## Summary

- `I8` to `I64` are signed and `U8` to `U64` unsigned, each with a module of its own.
- A literal takes its type from where it is written. `0x`, `0b` and `0o` start hex, binary
  and octal literals.
- There are no silent conversions. `<target>::from_<source>` converts, returning a `Result`
  when the value may not fit.
- Arithmetic panics on overflow. `checked_` functions return a `Result`, `wrapping_`
  functions roll over.
- `&`, `|`, `^`, `<<` and `>>` work on bits. `x ^ max_value` flips them all.
- `wrapping_from_` reinterprets the low bits, as between `U8` and `I8`.
- `I64` and `U64` stay exact in JavaScript, where `Int` stops at 2⁵³ - 1.
