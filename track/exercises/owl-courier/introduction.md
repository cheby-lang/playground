# Use

In Tandem Rentals you wrote `use x <- result::try(step)` to chain steps
that may fail. That is one use of `use`, but `use` knows nothing about
`Result`. It works with any call whose last argument is a function.
`list::map` takes the function to apply, `list::fold` the function that
adds the next element, and later you will meet functions that take the
body of a fiber scope or of a test. This lesson shows what `use` really
does, so that you can read and write all of them.

## The rest of the block becomes a function

Here is a function that writes a greeting for each name, first with an
anonymous function, then with `use`:

```cheby
//! Two ways to write the same call.

import std::list

fn greet_all(names: List<String>) -> List<String> {
  list::map(names, fn(name) { "Hello, {name}!" })
}

fn greet_all_with_use(names: List<String>) -> List<String> {
  use name <- list::map(names)
  "Hello, {name}!"
}

test "the same greetings" {
  assert greet_all(["Ada", "Bo"]) == ["Hello, Ada!", "Hello, Bo!"]
  assert greet_all_with_use(["Ada", "Bo"]) == greet_all(["Ada", "Bo"])
}
```

The line `use name <- list::map(names)` means: take **everything after this
line, up to the end of the block**, make it the body of an anonymous function
whose parameter is `name`, and pass that function as the **last argument**
of `list::map(names)`. The two functions above are exactly the same
program.

Read the arrow `<-` as "for each value that the call hands back". The call
on the right decides how often, and whether, the rest runs: `list::map`
runs it once per name.

## Binders

The names to the left of `<-` are the **binders**. They are the parameters
of the function that `use` makes. There can be several, none, or a
pattern.

- **Several**, separated by commas, when the function takes several
  arguments. `list::fold` calls its function with the total so far and the
  next element:

  ```cheby
  let words = ["owl", "moth", "bat"]
  let letters = {
    use total, word <- list::fold(words, 0)
    total + string::length(word)
  }
  assert letters == 10
  ```

- **None**, written `use <- f(…)`, when the function takes no arguments.
  The rest of the block then runs only if `f` decides to call it:

  ```cheby
  //! A function that may or may not run the rest.

  fn when_awake(awake: Bool, next: fn() -> String) -> String {
    case awake {
      True => next()
      False => "zzz"
    }
  }

  fn chat(awake: Bool) -> String {
    use <- when_awake(awake)
    "Good evening!"
  }

  test "the rest runs only when awake" {
    assert chat(True) == "Good evening!"
    assert chat(False) == "zzz"
  }
  ```

- **A pattern** that always matches, such as a tuple, takes the argument
  apart, just like the parameter of an anonymous function:

  ```cheby
  let stock = [("candles", 3), ("lanterns", 2)]
  let count = {
    use total, (_, n) <- list::fold(stock, 0)
    total + n
  }
  assert count == 5
  ```

## Where the function ends

A `use` takes the **whole rest of its block**, not just the next line. The
value of the `use` line is the value of the call, and that is the value of
the block. So in a function, the result of the call is the result of the
function.

When only part of a function should go into the callback, the function
that `use` makes, put the `use` in a block of its own and bind the block's
value:

```cheby
//! A use in a block of its own.

import std::list
import std::string

fn shout_all(names: List<String>) -> String {
  let loud = {
    use name <- list::map(names)
    string::uppercase(name)
  }
  string::join(loud, ", ")
}

test "only the block is the callback" {
  assert shout_all(["ada", "bo"]) == "ADA, BO"
}
```

## Stopping at the first error, again

Now `result::try` is no longer magic. It is a function that takes a `Result`
and a function. When the result is `Ok(value)`, it calls the function with
`value`; when it is an `Err`, it returns that error at once and never
calls the function. With `use`, each step that may fail takes one line,
and the first error stops the rest:

```cheby
//! Parsing a time such as "21:30", one step after another.

import std::int
import std::option
import std::result
import std::string

fn hours_and_minutes(text: String) -> Result<(Int, Int), String> {
  use (h, m) <- result::try(option::to_result(string::split_once(text, ":"), "no colon"))
  use hours <- result::try(result::replace_error(int::parse(h), "bad hours"))
  use minutes <- result::try(result::replace_error(int::parse(m), "bad minutes"))
  Ok((hours, minutes))
}

test "each step may stop the rest" {
  assert hours_and_minutes("21:30") == Ok((21, 30))
  assert hours_and_minutes("2130") == Err("no colon")
  assert hours_and_minutes("x:30") == Err("bad hours")
  assert hours_and_minutes("21:y") == Err("bad minutes")
}
```

All the steps must fail with the same type of error, here `String`. When a
step fails with another type, as `int::parse` does with `Err(Nil)`, change
its error first with `result::replace_error` or `result::map_error`.

Without `use`, the same function is three `case` expressions, each one
inside the one before.

## The same with Option

`option::then` is `result::try` for `Option`: on `Some(value)` it calls the
function, and on `None` it gives `None` and stops.

```cheby
//! Two lookups, each of which may find nothing.

import std::list
import std::option
import std::string

fn first_word(text: String) -> Option<String> {
  list::first(string::split(text, " "))
}

fn first_letter_of_first_word(text: String) -> Option<String> {
  use word <- option::then(first_word(text))
  list::first(string::to_graphemes(word))
}

test "None stops the rest" {
  assert first_letter_of_first_word("night owl") == Some("n")
  assert first_letter_of_first_word("") == None
}
```

## Writing your own

`use` works with **any** function whose last parameter is a function. To
let callers write `use`, put the function parameter last. `when_awake`
above is such a function: it decides whether the rest runs. A function can
also run the rest and then do something with its result:

```cheby
//! A function that wraps what the rest of the block gives.

fn in_brackets(body: fn() -> String) -> String {
  "[" + body() + "]"
}

fn badge(name: String) -> String {
  use <- in_brackets()
  "Owl " + name
}

test "the rest is wrapped" {
  assert badge("Wren") == "[Owl Wren]"
}
```

When the call takes no other arguments, you may leave out the parentheses:
`use <- in_brackets` means the same.

## You will see it again

Much of the standard library is meant to be called with `use`. Later in the
track you will open a scope for fibers with `use scope <- fiber::scope()`,
add fields to every log line of a block with `use <- log::with_fields(…)`,
and check a rule on many values with `use x <- property::for_all(…)`. Each of
them is just a function that takes the rest of the block.

## Summary

- `use x <- f(a)` passes the rest of the block to `f` as its last argument,
  as the function `fn(x) { … }`.
- There may be several binders, `use a, b <- …`, none, `use <- …`, or a
  pattern such as `(name, count)`.
- The `use` takes everything after it to the end of the block. Put it in a
  block of its own to limit what it takes.
- `use x <- result::try(r)` and `use x <- option::then(o)` go on with the
  value and stop at the first `Err` or `None`.
- Any function whose last parameter is a function works with `use`.
