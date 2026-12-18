# Property tests

An example test checks the cases you thought of. The bugs, unfortunately, live
in the cases you did not think of. A **property test** turns the question
around: you state a rule that must hold for every input, and Cheby draws a
hundred inputs and checks the rule on each. When one breaks it, Cheby makes
that input as small as it can and shows it to you.

## A first property

Here is the volume knob of a radio that goes from 0 to 11, and a property of
it:

```cheby
//! The volume knob of a radio, which goes from 0 to 11.

import std::gen
import std::property

/// Turns the knob from `volume` by `by` steps, and stops at both ends.
fn turn(volume: Int, by: Int) -> Int {
  case volume + by {
    v when v < 0 => 0
    v when v > 11 => 11
    v => v
  }
}

test "the knob stays between 0 and 11" {
  let steps = gen::pair(gen::int_between(0, 11), gen::int_between(-20, 20))
  use (volume, by) <- property::for_all(steps)
  let turned = turn(volume, by)
  assert turned >= 0 && turned <= 11
}
```

Two modules do the work:

- `std::gen` makes **generators**. A `gen::Generator<T>` draws values of type
  `T`. `gen::int_between(0, 11)` draws whole numbers from 0 to 11, and
  `gen::pair` draws two values at once, as a tuple.
- `std::property` runs **properties**. `property::for_all(steps)` draws a
  value from the generator and runs its body with that value, once per case.
  With `use`, the body is the rest of the test's block.

The body checks the rule with `assert`, as any test does. A failed `assert`
fails the case, and a failed case fails the test.

## When a property fails

The rule above is weak: a knob that stopped at 10 would pass it too. Here is a
stronger one. The knob turns by the whole amount, or it stops at an end:

```cheby
//! The volume knob of a radio, which goes from 0 to 11.

import std::gen
import std::property

fn turn(volume: Int, by: Int) -> Int {
  case volume + by {
    v when v < 0 => 0
    v when v > 11 => 11
    v => v
  }
}

test "the knob turns all the way or stops at an end" {
  let steps = gen::pair(gen::int_between(0, 11), gen::int_between(-20, 20))
  use (volume, by) <- property::for_all(steps)
  let turned = turn(volume, by)
  assert turned == volume + by || turned == 0 || turned == 11
}
```

Now say the knob had that bug, and stopped at 10 instead of 11. The property
finds a case that breaks the rule, and then **shrinks** it: it tries smaller
and simpler inputs as long as they still fail. The report shows the smallest:

```text
---- radio "the knob turns all the way or stops at an end" ----
property failed after 1 case, shrunk in 25 runs
  draw at src/main.cheby:16:23: (8, 4)
panicked at src/main.cheby:18:10:
assertion failed: turned == volume + by || turned == 0 || turned == 11
seed: 0  replay: AQAEnIz59__FxQKl4oKMj4msDggHAA
```

`(8, 4)` turns the knob from 8 up by 4, past the end, and it stops at 10
instead of 11. That small case shows the bug at a glance.

The last line lets you run exactly that case again. Put
`use <- property::with_replay("AQAE…")` at the start of the test's block, and
the property runs only that case, which helps while you debug.

Cases are random but repeatable: every run of `cheby test` draws the same
ones, so a failure does not come and go. `cheby test --seed random` draws
others, and `cheby test --cases 1000` draws more of them. Once you have fixed
a bug that a property found, add a plain test with the values from the
report, so the bug can never come back unnoticed.

## Generators

`std::gen` has generators for the built-in types, and functions that build
new generators out of others:

| Generator                         | Draws                                                 |
| --------------------------------- | ----------------------------------------------------- |
| `gen::int_between(low, high)`     | an `Int` from `low` to `high`                         |
| `gen::bool()`, `gen::int()`       | any `Bool`, any `Int`                                 |
| `gen::element(first, others)`     | one of the values given                               |
| `gen::string_of(alphabet)`        | a `String` of the characters of `alphabet`            |
| `gen::list(g)`                    | a list of values of `g`, often short, sometimes empty |
| `gen::list_between(g, low, high)` | a list of `low` to `high` values of `g`               |
| `gen::pair(a, b)`                 | a tuple of a value of `a` and a value of `b`          |
| `gen::option(g)`                  | `None`, or `Some` of a value of `g`                   |
| `gen::map(g, f)`                  | `f` of a value of `g`                                 |
| `gen::one_of(first, others)`      | a value of one of the generators given                |
| `gen::frequency(first, others)`   | the same, with a weight for each generator            |
| `gen::then(g, next)`              | a value of the generator that `next` makes from `g`'s |

`cheby doc std::gen` lists them all. `gen::sample(generator, seed, count)`
draws a few values so you can look at them:

```cheby
//! Generators of the radio's stations.

import std::gen
import std::list
import std::string

/// A station's name: one to three capital letters, such as "KX".
fn call_signs() -> gen::Generator<String> {
  let letters = gen::list_between(gen::element("K", ["W", "X", "Z"]), 1, 3)
  gen::map(letters, fn(picked) { string::join(picked, "") })
}

/// A list of stations and a position within it, which depends on the list.
fn stations_and_position() -> gen::Generator<(List<String>, Int)> {
  let stations = gen::non_empty_list(call_signs())
  gen::then(stations, fn(drawn) {
    let last = list::length(drawn) - 1
    gen::map(gen::int_between(0, last), fn(position) { (drawn, position) })
  })
}

test "call signs are one to three letters long" {
  let names = gen::sample(call_signs(), 7, 50)
  assert list::all(names, fn(name) { string::length(name) >= 1 && string::length(name) <= 3 })
}

test "a position is always within its list" {
  let drawn = gen::sample(stations_and_position(), 7, 50)
  assert list::all(drawn, fn(pair) {
    let (stations, position) = pair
    position < list::length(stations)
  })
}
```

`gen::map` reshapes the values of a generator. `gen::then` makes the second
part of a value depend on the first, here a position that must fall inside the
list drawn before it.

Build values the way your program builds them. A generator of a type of your
own should go through the functions that keep the type's rules, so it never
draws a value the program could not have made.

## `check`, `draw`, `assume` and `label`

`for_all` draws one value. When a case needs several values, or a value that
depends on what the body has computed so far, use `property::check` and draw
each value where you need it:

```cheby
//! A round trip on the radio's knob.

import std::gen
import std::property

fn turn(volume: Int, by: Int) -> Int {
  case volume + by {
    v when v < 0 => 0
    v when v > 11 => 11
    v => v
  }
}

test "turning up and back down returns, away from the ends" {
  use <- property::check()
  let volume = property::draw(gen::int_between(0, 11))
  let by = property::draw(gen::int_between(0, 11))
  property::assume(volume + by <= 11)
  let kind = case by {
    0 => "no turn"
    _ => "a turn"
  }
  property::label(kind)
  assert turn(turn(volume, by), 0 - by) == volume
}
```

- `property::draw(generator)` draws a value for the running case. The report
  of a failing case shows every value drawn, each with its line.
- `property::assume(condition)` skips a case for which `condition` is
  `False`. A skipped case neither passes nor fails. Use it for rare
  exceptions: when most cases are skipped, the property gives up, and a
  generator that draws only the values you want is the better fix.
- `property::label(text)` counts the case under `text`. When the property
  ends, a table shows how the cases were spread, so you can see whether the
  interesting ones were drawn at all:

```text
  74% a turn
  26% no turn
test radio "turning up and back down returns, away from the ends" ... ok
```

## Which rules to check

Good properties come in a few families:

| Family          | The rule                                         | Example                                   |
| --------------- | ------------------------------------------------ | ----------------------------------------- |
| Round trip      | undoing a step gives back the input              | `decode(encode(x)) == x`                  |
| Invariant       | something is true of every output                | a sorted list is in order                 |
| Same as a model | a clever version agrees with a simple one        | a fast search finds what a slow one finds |
| Doing it twice  | a second time changes nothing                    | `sort(sort(xs)) == sort(xs)`              |
| Related inputs  | changing the input changes the output in one way | adding one item adds one to the count     |

A property is only as good as its generator. If the generator never draws the
case that breaks the code, such as an empty list, a long run or a number at an
edge, the property passes and proves nothing. Look at the values with
`gen::sample`, and at the spread with `property::label`.

## Summary

- `std::gen` builds generators, and `std::property` runs properties on the
  values they draw.
- `use x <- property::for_all(generator)` checks a rule on one drawn value
  per case. `use <- property::check()` with `property::draw` draws several.
- A failing case is shrunk to a small one, and the report shows its values and
  a token that `property::with_replay` runs again.
- `property::assume` skips a case, and `property::label` shows how the cases
  were spread.
- Look for five kinds of rule: round trips, invariants, agreement with a
  model, doing it twice, and related inputs. Make sure the generator draws
  the hard cases.
