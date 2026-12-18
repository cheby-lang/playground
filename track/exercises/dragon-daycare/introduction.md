# Booleans

A `Bool` is the answer to a yes-or-no question. It has exactly two values,
`True` and `False`. They start with a capital letter, as every constructor
does in Cheby. A later lesson explains constructors.

```cheby
const lamp_is_on: Bool = True

test "a Bool is True or False" {
  assert lamp_is_on
  assert lamp_is_on == True
}
```

## Comparisons

A comparison asks a question about two values and answers with a `Bool`:

| Operator | Question                  | Example  | Result  |
| -------- | ------------------------- | -------- | ------- |
| `==`     | equal?                    | `3 == 3` | `True`  |
| `!=`     | different?                | `3 != 3` | `False` |
| `<`      | less than?                | `2 < 3`  | `True`  |
| `<=`     | less than or equal to?    | `3 <= 3` | `True`  |
| `>`      | greater than?             | `2 > 3`  | `False` |
| `>=`     | greater than or equal to? | `2 >= 3` | `False` |

Both sides must have the same type: an `Int` is never equal to a `String`,
and comparing them is a compile error rather than a silent `False`. Strings
compare too, in the order of their characters, so `"apple" < "banana"`.

A comparison is just a value, so a function can return it:

```cheby
fn is_adult(age: Int) -> Bool {
  age >= 18
}

test "comparisons are values" {
  assert is_adult(30)
  assert is_adult(17) == False
}
```

## And, or, not

Three operators combine `Bool`s:

| Operator   | Name | `True` when                    |
| ---------- | ---- | ------------------------------ |
| `a && b`   | and  | both `a` and `b` are `True`    |
| `a \|\| b` | or   | at least one of them is `True` |
| `!a`       | not  | `a` is `False`                 |

```cheby
fn can_swim(warm: Bool, lifeguard: Bool) -> Bool {
  warm && lifeguard
}

fn stay_home(sick: Bool, snowing: Bool) -> Bool {
  sick || snowing
}

fn is_awake(asleep: Bool) -> Bool {
  !asleep
}

test "and, or, not" {
  assert can_swim(True, True)
  assert !can_swim(True, False)
  assert stay_home(False, True)
  assert !stay_home(False, False)
  assert is_awake(False)
}
```

`&&` and `||` stop as soon as the answer is known: in `a && b`, when `a` is
`False`, `b` is never looked at. That matters when `b` would panic, such as
a division by zero: `n != 0 && 100 / n > 5` is safe for every `n`.

## Order of operators

`!` binds tightest, then the comparisons, then `&&`, then `||`. So

```cheby
fn ticket_price_ok(age: Int, price: Int) -> Bool {
  age < 12 && price == 0 || price == 10
}

test "&& before ||" {
  assert ticket_price_ok(8, 0)
  assert ticket_price_ok(40, 10)
  assert !ticket_price_ok(40, 0)
}
```

reads as `((age < 12) && (price == 0)) || (price == 10)`. When in doubt, add
the parentheses yourself: they cost nothing and help the next reader.

Comparisons do not chain. `0 < n < 10` is a compile error, and its message
suggests `0 < n && n < 10` instead.

A condition too long for one line continues on the next line when that line
starts with `&&` or `||`. `cheby fmt` breaks a long condition this way by
itself:

```cheby
fn may_ride(height_cm: Int, age: Int, with_adult: Bool, ride_open: Bool) -> Bool {
  ride_open
    && height_cm >= 120
    && height_cm <= 200
    && (age >= 12 || with_adult)
    && !(age < 8 && height_cm < 130)
}

test "a condition over several lines" {
  assert may_ride(150, 10, True, True)
  assert !may_ride(125, 7, True, True)
}
```

## Exactly one

`!=` on two `Bool`s is `True` when exactly one of them is `True`, and `==`
is `True` when both agree. No special operator is needed.

```cheby
test "exactly one of two" {
  assert (True != False) == True
  assert (True != True) == False
}
```

## No truthiness

Only a `Bool` is a condition. `0`, `""` and the empty list are not `False`,
so write the question out: `n == 0`, `string::is_empty(text)`.

## The module `std::bool`

The operators are built in, so `std::bool` is small. `bool::show` turns a
`Bool` into the text `"True"` or `"False"`, which is also what a hole in a
string shows:

```cheby
import std::bool

fn status(open: Bool) -> String {
  "open: " + bool::show(open)
}

test "a Bool as text" {
  assert status(True) == "open: True"
  assert bool::show(False) == "False"
}
```

`bool::compare` orders `False` before `True`, so `False < True`.

To make a program _do_ one thing or another depending on a `Bool`, Cheby has
`case`, the subject of the next lesson.

## Summary

- `Bool` has two values, `True` and `False`.
- `==`, `!=`, `<`, `<=`, `>` and `>=` compare two values of one type and
  give a `Bool`. They do not chain.
- `&&` is and, `||` is or, and `!` is not. `&&` and `||` skip their right
  side when the left side decides.
- `!` binds tightest, then comparisons, then `&&`, then `||`.
- `!=` on `Bool`s means "exactly one".
- Only a `Bool` is a condition. `bool::show` gives its text.
