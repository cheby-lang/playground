# Option

Some questions have no answer. What is the first element of an empty
list? Which book has the title "Zzz"? Who owns this umbrella? Many
languages answer with a special value, `null` or `nil`, that any variable
may hold, and a program that forgets to check for it crashes. Cheby has no
such value. A value that may be missing has a type that says so:
`Option`.

## Some and None

`Option` is a type with two variants, built into every module:

```text
type Option<T> {
  Some(T),
  None,
}
```

`Some(value)` holds a value, and `None` holds nothing. The `<T>` means
that an option can hold any type: `Option<Int>` is maybe an `Int`, and
`Option<String>` is maybe a `String`. (A later lesson, on generics, shows
how to write such types yourself.)

```cheby
/// The price of a fruit, if the shop sells it.
fn price(fruit: String) -> Option<Int> {
  case fruit {
    "apple" => Some(30)
    "pear" => Some(45)
    _ => None
  }
}

test "a price, or none" {
  assert price("pear") == Some(45)
  assert price("durian") == None
}
```

An `Option<Int>` is not an `Int`. You cannot add 1 to `price("pear")`:
the compiler stops you, because the price might be missing. To get at the
value, you have to deal with both variants, and that is the whole point.

## Taking an option apart

An option is a variant type, so `case` takes it apart:

```cheby
fn price(fruit: String) -> Option<Int> {
  case fruit {
    "apple" => Some(30)
    _ => None
  }
}

fn price_tag(fruit: String) -> String {
  case price(fruit) {
    Some(cents) => "{fruit}: {cents} cents"
    None => "no {fruit} today"
  }
}

test "both cases" {
  assert price_tag("apple") == "apple: 30 cents"
  assert price_tag("kiwi") == "no kiwi today"
}
```

## Where options come from

Many functions of the standard library return an option whenever their
answer may not exist:

```cheby
import std::list
import std::string

test "functions that may find nothing" {
  assert list::first([7, 8, 9]) == Some(7)
  assert list::first(["x"]) == Some("x")
  assert list::get(["a", "b"], 1) == Some("b")
  assert list::get(["a", "b"], 5) == None
  assert list::find([3, 8, 10], fn(n) { n > 5 }) == Some(8)
  assert string::first("hello") == Some("h")
}
```

`list::find` takes a list and a function that says yes or no to an
element. It returns the first element that gets a yes, if any.

## The functions of std::option

Writing a `case` every time gets long. `std::option` has functions for
the common shapes of work:

| Function                  | What it does                                             |
| ------------------------- | -------------------------------------------------------- |
| `option::unwrap_or(o, d)` | the value of a `Some`, or the default `d` for `None`     |
| `option::map(o, f)`       | `Some(f(value))`, or `None` for `None`                   |
| `option::then(o, f)`      | `f(value)`, which returns an option itself, or `None`    |
| `option::or(a, b)`        | `a` if it is a `Some`, and `b` otherwise                 |
| `option::is_some(o)`      | whether `o` holds a value                                |
| `option::values(list)`    | the values of the `Some`s in a list of options, in order |

```cheby
import std::option

fn price(fruit: String) -> Option<Int> {
  case fruit {
    "apple" => Some(30)
    "pear" => Some(45)
    _ => None
  }
}

/// The discount code of a fruit, if it has one.
fn code(fruit: String) -> Option<String> {
  case fruit {
    "pear" => Some("PEAR5")
    _ => None
  }
}

test "the option toolbox" {
  assert option::unwrap_or(price("kiwi"), 0) == 0
  assert option::map(price("apple"), fn(cents) { cents * 2 }) == Some(60)
  assert option::map(price("kiwi"), fn(cents) { cents * 2 }) == None
  assert option::or(price("kiwi"), price("pear")) == Some(45)
  assert option::values([price("apple"), price("kiwi"), price("pear")]) == [30, 45]
}

test "then chains two steps that may each find nothing" {
  let found = option::then(Some("pear"), code)
  assert found == Some("PEAR5")
  assert option::then(Some("apple"), code) == None
  assert option::then(None, code) == None
}
```

The difference between `map` and `then` is worth a second look. With
`map`, the function always succeeds, and the result is wrapped in `Some`
for you. With `then`, the function may itself find nothing, so it returns
an option, and `then` passes it on as it is. Using `map` there would give
an `Option<Option<String>>`, which is rarely what you want.

## Options in records

A field that may be empty is an `Option` too:

```cheby
type Pet {
  name: String,
  nickname: Option<String>,
}

fn call(pet: Pet) -> String {
  case pet.nickname {
    Some(nickname) => nickname
    None => pet.name
  }
}

test "an optional field" {
  assert call(Pet { name: "Bartholomew", nickname: Some("Barty") }) == "Barty"
  assert call(Pet { name: "Rex", nickname: None }) == "Rex"
}
```

## Summary

- `Option<T>` is `Some(value)` or `None`. Cheby has no `null`.
- The compiler makes you handle `None` before you can use the value.
- Many std functions return options: `list::first`, `list::get`,
  `list::find`, `string::first`.
- `option::unwrap_or` gives a default, `option::map` changes the value,
  `option::then` chains another step that may find nothing,
  `option::or` falls back to another option, and `option::values` keeps
  the values of a list of options.
