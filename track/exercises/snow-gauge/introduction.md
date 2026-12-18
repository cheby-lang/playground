# Pipes

Data often goes through several steps: clean it, change each part,
combine the parts, format the result. Written as nested calls, the steps
read from the inside out, and the first step is the one written last:

```cheby
let total = list::sum(list::map(list::filter([3, -1, 4], fn(n) { n >= 0 }), fn(n) { n * 10 }), 0)
assert total == 70
```

Cheby also warns when calls nest more than three deep, so a longer chain
of steps should not be written this way at all. The **pipe** operator `|>` lets
you write the steps in the order they happen.

## Piping into a function

`value |> f` calls `f` with `value`. It means the same as `f(value)`:

```cheby
let size = [1, 2, 3]
  |> list::length
assert size == 3
```

This short form is only for a function of one parameter. You write the
function bare, without parentheses.

## Holes

Most functions take more than one argument. Pipe into them by writing a
call with a `_` where the piped value goes. The `_` is called the
**hole**:

```cheby
let doubled = [1, 2, 3]
  |> list::map(_, fn(n) { n * 2 })
assert doubled == [2, 4, 6]
```

`xs |> list::map(_, f)` means `list::map(xs, f)`. The hole may be in any
position, not only the first:

```cheby
let greeting = "world"
  |> string::add("hello, ", _)
assert greeting == "hello, world"
```

A call with more than one parameter always needs its hole:
`xs |> list::map(f)` is a compile error, because Cheby cannot guess where
`xs` should go.

## Pipelines

Pipes chain. Each `|>` takes the result of everything before it, so a
**pipeline** reads from top to bottom, one step per line:

```cheby
let total = [3, -1, 4]
  |> list::filter(_, fn(n) { n >= 0 })
  |> list::map(_, fn(n) { n * 10 })
  |> list::sum(_, 0)
assert total == 70
```

This is the first example of the lesson again. `cheby fmt` puts each
stage of a pipeline on its own line, with `|>` at the start of the line.
When a pipeline is the result of a function, its stages line up with its
first value:

```cheby
//! A pipeline as the body of a function.

import std::list
import std::string

/// The names, each in capitals, joined with commas.
fn shout_all(names: List<String>) -> String {
  names
  |> list::map(_, string::uppercase)
  |> string::join(_, ", ")
}

test "shouting" {
  assert shout_all(["ana", "bo"]) == "ANA, BO"
}
```

## A hole inside a hole

A `_` belongs to the call that has it as a whole argument. In the stage
below, the first `_` is the pipe's hole, and the second makes the
function capture `int::min(_, 5)`, as you saw in Alchemist's Bench:

```cheby
let capped = [2, 9, 4]
  |> list::map(_, int::min(_, 5))
assert capped == [2, 5, 4]
```

So `xs |> list::map(_, int::min(_, 5))` means
`list::map(xs, fn(n) { int::min(n, 5) })`.

## Piping into other functions

Any expression that gives a function can be a stage. An anonymous
function works:

```cheby
let message = 3
  |> fn(n) { "{n} apples" }
assert message == "3 apples"
```

To pipe into the function that a call returns, put the call in
parentheses, so that Cheby does not look for a hole in it:

```cheby
//! Piping into a function that a call returns.

fn add(amount: Int) -> fn(Int) -> Int {
  fn(n) { n + amount }
}

test "a function from a call" {
  let result = 10
    |> (add(5))
  assert result == 15
}
```

## When to use a pipe

A pipe is best when the data flows through a few steps, each of which
takes the result of the one before. When two values are combined, or one
step is long, a `let` with a good name is often clearer. Both forms mean
the same, so pick the one that reads better.

## Summary

- `x |> f` means `f(x)`, for a function of one parameter.
- `x |> f(a, _, b)` puts `x` in the hole: `f(a, x, b)`. A function of more
  than one parameter always needs the hole.
- A pipeline chains stages from top to bottom, one per line.
- A `_` nested in an argument makes a function capture of its own.
- Put a call in parentheses to pipe into the function it returns.
