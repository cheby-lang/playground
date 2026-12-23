# Panics

A program can go wrong in two very different ways.

- **Something outside the program is not as hoped.** A user types `twelve` where you
  asked for a number, a file holds a broken line, a radio message arrives garbled. This
  is normal. The program must expect it and deal with it.
- **The program itself is wrong.** A function receives a value that its callers promised
  never to pass, or a `case` reaches an arm that the code before it made impossible.
  This is a bug. Nothing sensible can happen next, and the best thing to do is to stop
  loudly, at the place where the bug shows.

Cheby has a tool for each. Expected failures are **values**, of type `Result` or
`Option`, which you already know. Bugs are **panics**. This lesson is about panics, and
about choosing between the two.

## Errors are values first

Cheby has no exceptions, no `try` and no `catch`. A function that can fail in a way its
caller should handle says so in its type:

```cheby
import std::int

/// Reads a number of candles from a shop's order form.
fn candles(text: String) -> Result<Int, String> {
  case int::parse(text) {
    Ok(n) => Ok(n)
    Err(_) => Err("not a number: {text}")
  }
}
```

The caller sees `Result` in the signature and cannot forget the `Err` case: the compiler
makes every `case` on a `Result` handle both. Use a value whenever the failure comes from
outside the program. That covers input, files, the network and anything a person typed.

## `panic`

`panic` stops the running program at once. It is a keyword, not a function, and it takes
its message after `as`:

```cheby
/// The name of a weekday, counting Monday as 1.
fn weekday(day: Int) -> String {
  case day {
    1 => "Monday"
    2 => "Tuesday"
    3 => "Wednesday"
    4 => "Thursday"
    5 => "Friday"
    6 => "Saturday"
    7 => "Sunday"
    _ => panic as "there is no weekday {day}"
  }
}

test "weekdays have names" {
  assert weekday(1) == "Monday"
  assert weekday(7) == "Sunday"
}
```

`weekday(9)` prints a report on standard error and ends the program:

```text
panicked at src/main.cheby:11:10:
there is no weekday 9
```

The report names the file, the line and the column where the panic started, so you can go
straight to the bug. `panic` on its own, without `as`, reports `explicit panic`.

`panic` has the type `Never`, the type with no values. An expression of type `Never`
never finishes, so it fits wherever any type is expected. That is why the last arm above
can panic while the other arms give a `String`.

Panic only for bugs. `weekday(9)` is a bug if every caller has already checked the day,
for example because the day came from a calendar that only holds 1 to 7. If the day came
straight from the user, `weekday` should return an `Option<String>` instead.

## `assert`

`assert` checks a condition and panics when it is `False`. You have used it in tests, but
it works anywhere a statement can stand. In a function it states a promise that the callers
must keep:

```cheby
/// Splits `total` cakes fairly between `guests` guests.
fn slices_each(total: Int, guests: Int) -> Int {
  assert guests > 0 as "a party needs guests"
  total / guests
}

test "everyone gets the same" {
  assert slices_each(12, 4) == 3
}
```

When the condition is a comparison, the report shows both sides:

```text
assertion failed: a party needs guests
  left: 0
 right: 0
```

Without `as`, the first line shows the condition's own text, `assertion failed: guests > 0`.
Assertions are never switched off, not even in a release build.

## `let assert`

A `let` takes a value apart with a pattern that always matches. `let assert` takes a
pattern that might not match, and panics if it does not. Use it when you know, from the
way the program works, that the value has the shape you need:

```cheby
import std::string

/// The hour of a time written as `HH:MM` by the program's own clock.
fn hour(time: String) -> String {
  let assert Some((hours, _)) = string::split_once(time, ":") as "not a time: {time}"
  hours
}

test "the hour comes before the colon" {
  assert hour("21:45") == "21"
}
```

A failing `let assert` reports the value that did not match:

```text
`let assert` pattern did not match: not a time: noon
  value: None
```

## `expect`

`option::expect` and `result::expect` take the value out of a `Some` or an `Ok`, and panic
with your message otherwise, after the words `precondition failed:`. They read well at the end
of a pipeline:

```cheby
import std::list
import std::option

const prices: List<(String, Int)> = [("tea", 3), ("cake", 5)]

/// The price of an item, which every caller takes from the menu itself.
fn price(item: String) -> Int {
  prices
  |> list::find_map(_, fn(entry) {
    let (name, cost) = entry
    case name == item {
      True => Some(cost)
      False => None
    }
  })
  |> option::expect(_, "{item} is not on the menu")
}

test "the menu has prices" {
  assert price("cake") == 5
}
```

## `todo`

`todo` marks code that is not written yet. Like `panic`, it has the type `Never` and takes
an optional message:

```cheby
/// The cost of shipping a parcel abroad.
fn shipping_abroad(_grams: Int) -> Int {
  todo as "ask the post office for its prices"
}
```

The compiler warns about every `todo`, so none is forgotten, and reaching one at run time
panics with `not implemented: ask the post office for its prices`. Every exercise of this
track starts with `todo`s for you to replace.

## Panics the program did not ask for

Some operations panic by themselves, because their result would make no sense:

| Expression                              | Panic message               |
| --------------------------------------- | --------------------------- |
| `10 / 0` or `10 % 0`                    | `division by zero`          |
| an `Int` sum or product that is too big | `integer overflow`          |
| `1 << 64`                               | `shift amount out of range` |

An `Int` holds 64 bits when the program runs natively, but only 53 bits and a sign in
JavaScript, which is where this playground runs your code. There, any result beyond
±9,007,199,254,740,991 panics with `integer overflow`. Overflow never wraps silently.

## What a panic does

A panic stops the current fiber, Cheby's unit of work. A plain program has one fiber, so
the whole program stops. A test that panics fails, and its report shows the message.

Code that runs other code, such as a test runner or a server that must survive a broken
request, can stop a panic at a boundary with `fiber::scope`. The call returns `Err` with
the panic, and the program goes on:

```cheby
import std::fiber

/// The message of the panic that `f` raises, or `None` when it returns normally.
fn panic_message(f: fn() -> Int) -> Option<String> {
  case fiber::scope(fn(_) { f() }) {
    Ok(_) => None
    Err(failure) => Some(fiber::message(failure))
  }
}

test "dividing by zero panics" {
  let zero = 0
  assert panic_message(fn() { 7 / zero }) == Some("division by zero")
  assert panic_message(fn() { 7 / 7 }) == None
}
```

The tests of this exercise use a helper like this one to check that your functions panic
with the right message. In ordinary code you rarely need it: if something is a bug, let it
stop the program, and if it is not a bug, return a value.

## Which one to use

| Situation                                           | Use                    |
| --------------------------------------------------- | ---------------------- |
| Input from a person, a file or the network is wrong | `Result` or `Option`   |
| A caller broke the function's promise               | `assert cond as "…"`   |
| A `case` arm that the code makes impossible         | `panic as "…"`         |
| A value whose shape you know for certain            | `let assert`, `expect` |
| Code you have not written yet                       | `todo as "…"`          |

## Summary

- Failures that can happen in a correct program are values: `Result` and `Option`.
- Bugs panic. `panic as "…"` stops the fiber with a message and a location.
- `assert cond as "…"` checks a promise anywhere, not only in tests.
- `let assert pattern = value as "…"`, `option::expect` and `result::expect` take a
  value apart when you know its shape.
- `todo` marks unfinished code: a warning at compile time, a panic at run time.
- `panic` and `todo` have the type `Never`, so they fit anywhere.
- Division by zero and integer overflow panic by themselves, and in JavaScript an `Int`
  overflows past ±(2^53 - 1).
- `fiber::scope` turns a panic into an `Err` at a boundary, which is how tests check for
  panics.
