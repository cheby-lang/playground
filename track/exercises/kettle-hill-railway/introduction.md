# Testing

A program that works today breaks tomorrow when someone changes it, unless
something checks it each time. In Cheby that something is a `test` block,
and `cheby test` runs every one of them. The Test button of this page runs
`cheby test` too: every exercise you have solved so far was checked by tests
that someone wrote. Now you write your own.

## A test block

A test is an item, like a function, with a name and a body:

```cheby
//! Prices at the gate of the city zoo.

/// The price in euros of a ticket for a visitor of `age` years.
fn ticket_price(age: Int) -> Int {
  case {
    age < 4 => 0
    age < 16 => 5
    age < 65 => 10
    _ => 6
  }
}

test "toddlers go in free" {
  assert ticket_price(0) == 0
  assert ticket_price(3) == 0
}

test "a child pays half" {
  assert ticket_price(4) == 5
  assert ticket_price(15) == 5
}
```

`cheby test` prints a line per test and a summary:

```text
test zoo "toddlers go in free" ... ok
test zoo "a child pays half" ... ok

test result: ok. 2 passed; 0 failed; 0 filtered out
```

A test passes when its body ends without a panic. It is never called by name:
`cheby test` finds it, and no other build includes it, so tests cost the
finished program nothing.

## `assert`

`assert` takes a `Bool` and panics when it is `False`. When the condition
compares two values, the report shows both sides, so you see what went wrong
without adding a print:

```text
---- zoo "a child pays half" ----
panicked at src/main.cheby:20:10:
assertion failed: ticket_price(15) == 5
  left: 10
 right: 5
```

Put the value you compute on the left and the value you expect on the right,
and the report reads naturally.

`assert` is a statement, not an expression. Where an expression is needed,
such as the body of a `case` arm, wrap it in a block:
`Some(n) => { assert n > 0 }`.

## `let assert`

To take a value apart and fail when it has the wrong shape, write
`let assert`:

```cheby
//! Reading a number of seats.

import std::int

test "a number of seats reads back" {
  let assert Ok(seats) = int::parse("42")
  assert seats == 42
}

test "a word is no number" {
  let assert Err(_) = int::parse("many")
}
```

The first test panics if `int::parse` returns an `Err`, and otherwise binds
`seats`. The second passes only when the parse fails. Compare that with
`assert int::parse("many") == Err(Nil)`, which checks the exact error as
well.

## Tests that return a `Result`

A test's body may also end with a `Result`. `Ok(Nil)` passes and an `Err`
fails, with the error in the report. In such a test, `use` with
`result::try` works as it does in a function:

```cheby
//! Adding up tickets that arrive as text.

import std::int
import std::result

fn total(a: String, b: String) -> Result<Int, Nil> {
  use x <- result::try(int::parse(a))
  use y <- result::try(int::parse(b))
  Ok(x + y)
}

test "two tickets add up" {
  use sum <- result::try(total("3", "4"))
  assert sum == 7
  Ok(Nil)
}
```

## Where tests live

A test sees everything in its module, `priv` items included, so the tests of
a helper can sit right below the helper. A larger package often has a module
of its own for tests, such as `src/zoo_test.cheby`, which imports the module
it tests like any other module does. It can then call every item that is not
`priv`. This track keeps its tests in such a module, which you can read on
the Tests tab.

`cheby test` runs every test of the package. Give it part of a name to run
only some: `cheby test price` runs the tests whose name contains `price`, and
`cheby test --module zoo::gate` the tests of one module.

## What to test

A test is worth most where a program is most likely to be wrong:

- **The edges.** A rule such as "under 4 goes free" has an edge between 3
  and 4. Test both sides of it. Many bugs are a `<` that should be `<=`.
- **Each rule once.** One test per rule, with a name that says the rule, tells
  you what broke when it fails: `"a child pays half"` beats `"test 2"`.
- **The failures.** Input that should be refused must be refused. Check the
  errors as well as the answers.
- **A known answer.** Work one example out by hand and compare.

A test that never fails tells you nothing. When you write one, break the code
on purpose for a moment and check that the test notices.

## Tests that take the code under test

Sometimes several functions should follow the same rules: a new version and the
old one, or the versions of several people. Write the checks once, as a
function that takes the code under test, and call it from tests:

```cheby
//! Two ways of pricing a ticket, checked by one inspection.

fn price_with_case(age: Int) -> Int {
  case {
    age < 4 => 0
    age < 16 => 5
    age < 65 => 10
    _ => 6
  }
}

fn price_with_guards(age: Int) -> Int {
  case age {
    a when a >= 65 => 6
    a when a >= 16 => 10
    a when a >= 4 => 5
    _ => 0
  }
}

/// Panics when `price` breaks a rule of the zoo's gate.
fn inspect(price: fn(Int) -> Int) {
  assert price(3) == 0
  assert price(4) == 5
  assert price(15) == 5
  assert price(16) == 10
  assert price(64) == 10
  assert price(65) == 6
}

test "the pricing with case follows the rules" {
  inspect(price_with_case)
}

test "the pricing with guards follows the rules" {
  inspect(price_with_guards)
}
```

`inspect` returns `Nil` when every rule holds and panics at the first rule
that does not, so it fails whichever test calls it.

## `panic` and `todo`

Two expressions end the program on purpose. `panic as "message"` is for a
state that should never happen. `todo as "message"` marks code that you have
not written yet: it compiles, `cheby check` warns about it, and it panics when
it runs. Every stub in this track is made of `todo`s, which is why its tests
fail until you replace them.

## Summary

- `test "name" { … }` declares a test, and `cheby test [FILTER]` runs the
  tests. A test passes when it ends without a panic, or with `Ok(Nil)`.
- `assert condition` panics when the condition is `False`, and shows both
  sides of a failed comparison. `let assert pattern = value` checks a shape
  and binds its parts.
- A test can use every item of its module, `priv` included. A test module
  imports what it tests.
- Test the edges of each rule, one rule per test, and the failures too.
- A function that takes the code under test checks several implementations
  with one set of rules.
