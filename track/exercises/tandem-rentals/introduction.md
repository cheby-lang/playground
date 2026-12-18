# Result

Things go wrong. A customer types `"seven"` where a number belongs, a file
is missing, a bike is already rented. Many languages throw an
**exception** and hope that someone, somewhere, catches it. Cheby has no
exceptions. A function that can fail says so in its type, and returns its
failure as an ordinary value: a `Result`.

## Ok and Err

`Result` is a type with two variants, built into every module:

```text
type Result<T, E> {
  Ok(T),
  Err(E),
}
```

`Ok(value)` holds the value of a success, and `Err(error)` holds what
went wrong. Both types are part of the type: `Result<Int, String>` is an
`Int`, or a `String` that explains why there is none.

`int::parse` is a good first example. Not every text is a number, so it
returns a `Result`:

```cheby
import std::int

test "parsing can fail" {
  assert int::parse("42") == Ok(42)
  assert int::parse("-7") == Ok(-7)
  assert int::parse("forty-two") == Err(Nil)
}
```

Its error is `Nil`, the value that carries no information: there is only
one way for a parse to fail, so there is nothing more to say.

As with `Option`, you cannot use a `Result<Int, Nil>` as an `Int`. You
have to look at it, and `case` is the first tool for that:

```cheby
import std::int

fn double_text(text: String) -> String {
  case int::parse(text) {
    Ok(n) => {
      let doubled = n * 2
      "{doubled}"
    }
    Err(_) => "not a number"
  }
}

test "both outcomes" {
  assert double_text("21") == "42"
  assert double_text("x") == "not a number"
}
```

## Errors of your own

`Option` would do for a function that fails in only one way. `Result`
shines when there are several ways to fail and the caller needs to know
which one happened. Describe them with a variant type of your own:

```cheby
import std::string

type SignupError {
  TooShort(Int),
  NoAtSign,
}

fn check_email(email: String) -> Result<String, SignupError> {
  let length = string::length(email)
  case length < 6, string::contains(email, "@") {
    True, _ => Err(TooShort(length))
    False, False => Err(NoAtSign)
    False, True => Ok(email)
  }
}

test "errors that say what went wrong" {
  assert check_email("a@b.c") == Err(TooShort(5))
  assert check_email("hello.world") == Err(NoAtSign)
  assert check_email("me@example.com") == Ok("me@example.com")
}
```

(`case a, b` matches two values at once, one pattern for each. The
lesson on patterns covers it in depth.)

An error type is data like any other: its variants can carry values that
help to explain the problem later, such as the length here.

## The functions of std::result

`std::result` has functions for the everyday cases:

| Function                      | What it does                                                    |
| ----------------------------- | --------------------------------------------------------------- |
| `result::map(r, f)`           | `Ok(f(value))`, or the `Err` unchanged                          |
| `result::map_error(r, f)`     | `Err(f(error))`, or the `Ok` unchanged                          |
| `result::replace_error(r, e)` | `Err(e)` for any error, or the `Ok` unchanged                   |
| `result::unwrap_or(r, d)`     | the value of an `Ok`, or the default `d`                        |
| `result::try(r, f)`           | `f(value)`, which returns a result itself, or the `Err`         |
| `result::all(results)`        | `Ok` of every value, or the first `Err`                         |
| `result::partition(results)`  | a tuple of the values of the `Ok`s and the errors of the `Err`s |
| `option::to_result(o, e)`     | turns `Some(v)` into `Ok(v)` and `None` into `Err(e)`           |

`map_error` and `replace_error` are what you need to turn someone else's
error into one of yours:

```cheby
import std::int
import std::result

type FormError {
  NotANumber(String),
}

fn read_age(text: String) -> Result<Int, FormError> {
  result::replace_error(int::parse(text), NotANumber(text))
}

test "a Nil error becomes a helpful one" {
  assert read_age("12") == Ok(12)
  assert read_age("twelve") == Err(NotANumber("twelve"))
}
```

## Chaining steps with use

Real work has several steps, and each can fail. With `case`, every step
nests one level deeper, and the code walks off to the right of the
screen. `result::try` runs the next step only when the last one worked,
and passes an `Err` straight through:

```cheby
import std::int
import std::result

type FormError {
  NotANumber(String),
  TooYoung(Int),
}

fn read_age(text: String) -> Result<Int, FormError> {
  result::replace_error(int::parse(text), NotANumber(text))
}

fn check_age(age: Int) -> Result<Int, FormError> {
  case age >= 16 {
    True => Ok(age)
    False => Err(TooYoung(age))
  }
}

fn admit(text: String) -> Result<String, FormError> {
  result::try(read_age(text), fn(age) {
    result::try(check_age(age), fn(checked) { Ok("welcome, age {checked}") })
  })
}

test "try runs the next step only after a success" {
  assert admit("30") == Ok("welcome, age 30")
  assert admit("12") == Err(TooYoung(12))
  assert admit("old") == Err(NotANumber("old"))
}
```

That still nests. This is where Cheby's `use` comes in. The statement

```text
use age <- result::try(read_age(text))
rest of the block
```

means exactly `result::try(read_age(text), fn(age) { rest of the block })`.
`use` takes everything after it in the block, wraps it in an anonymous
function with `age` as its parameter, and passes that function as the
last argument of the call after `<-`. So `admit` becomes a flat list of
steps:

```cheby
import std::int
import std::result

type FormError {
  NotANumber(String),
  TooYoung(Int),
}

fn read_age(text: String) -> Result<Int, FormError> {
  result::replace_error(int::parse(text), NotANumber(text))
}

fn check_age(age: Int) -> Result<Int, FormError> {
  case age >= 16 {
    True => Ok(age)
    False => Err(TooYoung(age))
  }
}

fn admit(text: String) -> Result<String, FormError> {
  use age <- result::try(read_age(text))
  use checked <- result::try(check_age(age))
  Ok("welcome, age {checked}")
}

test "use flattens the chain" {
  assert admit("30") == Ok("welcome, age 30")
  assert admit("12") == Err(TooYoung(12))
  assert admit("old") == Err(NotANumber("old"))
}
```

Read each `use x <- result::try(step)` as "do `step`, and if it worked,
call its value `x` and go on; if not, stop here and return its error".
All the steps must share one error type, which is one more reason to give
your module an error type of its own.

## Lists of results

`list::try_map` calls a function on every element. The function may fail,
and `try_map` stops at the first failure:

```cheby
import std::int
import std::list
import std::result

test "all or nothing" {
  assert list::try_map(["1", "2", "3"], int::parse) == Ok([1, 2, 3])
  assert list::try_map(["1", "x", "3"], int::parse) == Err(Nil)
}

test "keep the good and count the bad" {
  let results = list::map(["1", "x", "3", "y"], int::parse)
  let (numbers, errors) = result::partition(results)
  assert numbers == [1, 3]
  assert list::length(errors) == 2
}
```

## Errors and panics

A `Result` is for failures that you expect: bad input, a missing record,
a full bus. A bug in the program is different. When something happens
that can only mean a mistake in the code, stop the program with
`panic as "message"`, which needs no type of its own. A good rule: if a
caller could sensibly do something about it, return an `Err`.

## Summary

- `Result<T, E>` is `Ok(value)` or `Err(error)`. Cheby has no exceptions.
- Give a module an error type of its own, with a variant for each way to
  fail.
- `result::map`, `map_error`, `replace_error` and `unwrap_or` reshape a
  result. `option::to_result` turns an option into one.
- `use x <- result::try(step)` runs the rest of the block only when `step`
  worked, and returns its `Err` otherwise.
- `list::try_map` and `result::all` stop at the first error, and
  `result::partition` splits the successes from the failures.
