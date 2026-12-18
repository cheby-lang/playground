# Anonymous functions

In Cheby a function is a value, like a number or a list. You can bind it
to a name, put it in a list, pass it to another function and return it
from one. This lesson shows how, and how to write a function right where
you need it, without giving it a name.

## Functions are values

A top-level function's name, written without parentheses, is the
function itself:

```cheby
//! A function bound to a name.

fn double(n: Int) -> Int {
  n * 2
}

test "a function in a name" {
  let twice = double
  assert twice(21) == 42
}
```

`twice` and `double` are the same function, and calling `twice(21)` calls
it. You already passed functions to `list::map` and `list::filter` in this
way.

## Function types

A function's type is written with `fn`, the types of its parameters, an
arrow and the type of its result:

| Type                      | A function that…                              |
| ------------------------- | --------------------------------------------- |
| `fn(Int) -> Int`          | takes an `Int` and returns an `Int`           |
| `fn(String, Int) -> Bool` | takes a `String` and an `Int`, gives a `Bool` |
| `fn() -> String`          | takes nothing and returns a `String`          |
| `fn(Int) -> Nil`          | takes an `Int` and returns nothing useful     |

A function that takes another function as a parameter names that
parameter's type in its signature, and calls the parameter like any
function:

```cheby
//! A function that takes a function.

fn apply_to_ten(f: fn(Int) -> Int) -> Int {
  f(10)
}

fn negate(n: Int) -> Int {
  -n
}

test "pass a function" {
  assert apply_to_ten(negate) == -10
}
```

## Anonymous functions

An **anonymous function** is written with `fn`, its parameters between
parentheses and its body between braces. You can write one wherever an
expression may stand:

```cheby
let triple = fn(n) { n * 3 }
assert triple(5) == 15
assert list::map([1, 2], fn(n) { n * 3 }) == [3, 6]
```

You may leave out the types of the parameters and of the result, and
Cheby works them out from how the function is used. When it cannot, or
when you want to be clear, write them as in a signature:

```cheby
let describe = fn(name: String, age: Int) -> String { "{name} is {age}" }
assert describe("Pip", 7) == "Pip is 7"
```

The body is a block, so it may hold several lines. Its last expression is
the result:

```cheby
let price_with_tax = fn(cents) {
  let tax = cents / 10
  cents + tax
}
assert price_with_tax(200) == 220
```

A parameter may be a pattern that always matches, such as a tuple
pattern. It takes the argument apart at once:

```cheby
let pairs = [("apples", 3), ("pears", 5)]
let total = list::fold(pairs, 0, fn(sum, (_, count)) { sum + count })
assert total == 8
```

## Capturing names

An anonymous function may use any name that is in scope where it is
written. It **captures** that name's value:

```cheby
let bonus = 5
let add_bonus = fn(score) { score + bonus }
assert list::map([10, 20], add_bonus) == [15, 25]
```

Values in Cheby never change, so a captured value stays the same
forever. This is what makes functions that build functions useful.

## Returning functions

A function may return a function. Its result type is a function type:

```cheby
//! A function that makes functions.

import std::list

fn add(amount: Int) -> fn(Int) -> Int {
  fn(n) { n + amount }
}

test "a function factory" {
  let add_three = add(3)
  assert add_three(4) == 7
  assert list::map([1, 2], add(10)) == [11, 12]
}
```

Each call of `add` returns a new function that remembers its own
`amount`. A function may also take two functions and return a third, which
does one and then the other:

```cheby
//! Joining two functions.

fn and_then(first: fn(Int) -> Int, second: fn(Int) -> Int) -> fn(Int) -> Int {
  fn(n) { second(first(n)) }
}

test "first one, then the other" {
  let add_one_then_double = and_then(fn(n) { n + 1 }, fn(n) { n * 2 })
  assert add_one_then_double(4) == 10
}
```

Functions of the same type can go in a list, and a fold can run them one
after another:

```cheby
let steps = [fn(n) { n + 1 }, fn(n) { n * 10 }]
let result = list::fold(steps, 2, fn(value, step) { step(value) })
assert result == 30
```

## Function capture with `_`

Often an anonymous function only passes its argument on to another
function, with the other arguments already written. Cheby has a short
form for that: write the call with `_` in place of the missing argument.
This is a **function capture**:

```cheby
let add_one = int::add(1, _)
let at_most_ten = int::min(_, 10)
assert add_one(4) == 5
assert list::map([3, 12, 10], at_most_ten) == [3, 10, 10]
```

`int::min(_, 10)` means the same as `fn(n) { int::min(n, 10) }`. The rules:

- One call may have only one `_`. `int::add(_, _)` is an error.
- The `_` is a whole argument: `int::add(_ + 1, 2)` is an error.
- `f(_)` is just `f`, so write `f`.
- The other arguments are worked out once, when the capture is made, not
  each time the function is called.

## Repeating a step

The module `std::function` has two helpers for running one step many
times. `function::iterate(x, n, f)` calls `f` on `x`, then on the result,
`n` times in all. `function::fixpoint(x, f)` keeps calling `f` until the
result is the same as the value it came from:

```cheby
assert function::iterate(1, 10, int::mul(2, _)) == 1024
assert function::iterate(7, 0, int::mul(2, _)) == 7
let halve_up = fn(n) { (n + 1) / 2 }
assert function::fixpoint(100, halve_up) == 1
```

`fixpoint` runs forever when the values never settle, so use it only on a
step that is sure to reach a value it leaves alone.

## Things functions cannot do

Functions cannot be compared: `f == g` panics when it runs, because there
is no good answer to whether two functions do the same thing. And a
function prints as `<fn>` in debug output.

## Summary

- Functions are values: bind them, pass them, return them, keep them in
  lists.
- A function type is written `fn(Int, String) -> Bool`.
- `fn(x) { … }` is an anonymous function. Its types are usually worked out
  for you.
- An anonymous function captures the names it uses from around it.
- `int::add(1, _)` is a function capture, short for an anonymous function
  that fills in the other arguments.
- `function::iterate` repeats a step a number of times, and
  `function::fixpoint` repeats it until nothing changes.
