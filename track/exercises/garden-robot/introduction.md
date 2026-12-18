# Basics

Welcome to Cheby. This first lesson shows the pieces that every program is
made of: modules, functions, numbers, constants and names. Each later lesson
builds on them.

## A first program

```cheby
//! Says hello.

import std::io

fn main() {
  io::println("Hello, garden!")
}
```

- `//!` starts a comment that describes the whole file.
- `import std::io` brings in the module `io` of the standard library, the
  library that comes with Cheby.
- `fn main()` declares a function named `main`. A program starts there.
- `io::println(…)` calls the function `println` of the module `io`. You
  always write the module's name, then `::`, then the function's name.

There are no semicolons. Each statement goes on its own line, and the
indentation is two spaces.

## Functions

A function has a name, its parameters with their types, the type of its
result after `->`, and a body in braces:

```cheby
fn add_one(n: Int) -> Int {
  n + 1
}

test "add_one adds one" {
  assert add_one(41) == 42
}
```

Cheby has no `return`. The body's **last expression is the result**. Here
the body is the single expression `n + 1`, so `add_one(41)` is `42`.

Every parameter needs its type, and so does the result. Types start with an
upper-case letter: `Int` is a whole number, `String` is text, and `Bool`
is `True` or `False`. A function without `->`, such as `main`, returns
`Nil`, the value that carries no information.

A function calls another one by name, with the arguments in parentheses:

```cheby
fn square(n: Int) -> Int {
  n * n
}

fn sum_of_squares(a: Int, b: Int) -> Int {
  square(a) + square(b)
}

test "three and four" {
  assert sum_of_squares(3, 4) == 25
}
```

The order of the functions in a file does not matter: `sum_of_squares` could
come first.

## Tests

The `test` blocks above check the code. `assert` takes a condition, and the
test fails when the condition is not true. In this track the tests are
already written for you: press **Test** and they run against your code.
When one fails, its message shows both sides of the `==`.

## Whole numbers

`Int` has the usual operators:

| Operator | Meaning                    | Example | Result |
| -------- | -------------------------- | ------- | ------ |
| `+`      | addition                   | `7 + 2` | `9`    |
| `-`      | subtraction                | `7 - 2` | `5`    |
| `*`      | multiplication             | `7 * 2` | `14`   |
| `/`      | division, toward zero      | `7 / 2` | `3`    |
| `%`      | remainder of that division | `7 % 2` | `1`    |
| `-`      | negation                   | `-(7)`  | `-7`   |

`*`, `/` and `%` bind tighter than `+` and `-`, so `1 + 2 * 3` is `7`.
Use parentheses to group: `(1 + 2) * 3` is `9`.

Division of whole numbers drops the fraction: `7 / 2` is `3`, not `3.5`.
The remainder `%` is what is left over, so `7 / 2 * 2 + 7 % 2` is `7`
again. Dividing by zero stops the program with a message, a _panic_.

```cheby
test "sharing 17 apples among 5 baskets" {
  assert 17 / 5 == 3
  assert 17 % 5 == 2
  assert (17 + 5 - 1) / 5 == 4
}
```

The last line is a common trick: adding `5 - 1` before dividing by `5`
rounds _up_, so it tells how many baskets 17 apples need when each basket
holds 5.

Long numbers may use `_` between groups of digits: `1_000_000`.

## Constants

A constant names a value for the whole module. Its type is always written:

```cheby
const seconds_per_minute: Int = 60

const seconds_per_hour: Int = 60 * seconds_per_minute

fn hours_to_seconds(hours: Int) -> Int {
  hours * seconds_per_hour
}

test "one hour" {
  assert hours_to_seconds(1) == 3600
}
```

The compiler computes a constant once, while it compiles the program, so the
running program only reads it. A constant may use other constants and call
functions.

## Names with `let`

Inside a body, `let` gives a name to a value for the lines that follow:

```cheby
fn price_with_tip(price: Int) -> Int {
  let tip = price / 10
  price + tip
}

test "a tenth more" {
  assert price_with_tip(250) == 275
}
```

A name is bound once and never changes. Cheby has no `=` that changes a
value later, so when you need another value, you give it another name:
`let subtotal = …`, then `let total = …`. The lesson on blocks says more.

Names of values and functions are `snake_case`: lower-case words joined by
`_`.

## Comments

| Comment | What it is for                              |
| ------- | ------------------------------------------- |
| `//`    | a note for the reader, which Cheby ignores  |
| `///`   | documents the function or constant below it |
| `//!`   | documents the whole module, at its top      |

```cheby
//! Tools for the kitchen.

/// How many cups a pot holds.
const cups_per_pot: Int = 8

/// The number of pots that `cups` cups fill completely.
fn full_pots(cups: Int) -> Int {
  // Division drops the cups of a pot that is not full.
  cups / cups_per_pot
}

test "full pots" {
  assert full_pots(20) == 2
}
```

## Modules and `pub`

Each `.cheby` file is a **module**, and a project of modules is a
**package**. In this exercise your code is the module `garden`, in
`src/garden.cheby`. The tests are another module. It imports yours with
`import garden_robot::garden` and then calls your functions, such as
`garden::trips(8)`.

Who may use a function or a constant depends on the word in front of it:

| Written     | Visible to                       |
| ----------- | -------------------------------- |
| `priv fn …` | its own module only              |
| `fn …`      | every module of the same package |
| `pub fn …`  | every package                    |

The functions of this exercise are `pub`, which is how a library offers its
functions to the world.

## `todo`

The functions you are given start with a body like this:

```cheby
fn not_yet(n: Int) -> Int {
  todo as "double n"
}
```

`todo` stands for code that is not written yet. The program compiles, and
when it reaches the `todo`, it stops with the message after `as`. Replace
each `todo` with your code.

## Summary

- A module is a file. It may start with a `//!` comment and `import`s.
- `fn name(param: Type) -> Type { … }` declares a function. Its last
  expression is its result, and there is no `return`.
- `Int` has `+`, `-`, `*`, `/` and `%`. `/` drops the fraction.
- `const name: Type = value` names a value for the whole module.
- `let name = value` names a value inside a body. A name never changes.
- `//`, `///` and `//!` are comments.
- `pub` makes a function or a constant visible to every package, and `priv`
  keeps it inside its own module.
