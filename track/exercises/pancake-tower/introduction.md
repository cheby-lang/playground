# Generics

Some functions do not care what type their values have. Swapping the two
parts of a pair works the same for a pair of numbers, a pair of strings or
a pair of anything else. Writing `swap_ints`, `swap_strings` and so on
would be silly. **Generics** let you write the function once, for every
type.

## Type parameters

A **type parameter** is a name for "some type, chosen by the caller". It
is written in angle brackets after the function's name, and can be used
in the signature wherever a type goes:

```cheby
fn swap<A, B>(pair: (A, B)) -> (B, A) {
  let (a, b) = pair
  (b, a)
}

test "one function, many types" {
  assert swap((1, "one")) == ("one", 1)
  assert swap((True, 2.5)) == (2.5, True)
}
```

`A` and `B` stand for the types of whatever the caller passes. At the
first call, `A` is `Int` and `B` is `String`. At the second, they are
`Bool` and `Float`. The caller does not have to write them: Cheby works
them out from the arguments. Type parameters start with an upper-case
letter, and short names such as `T`, `A` and `B` are the custom.

You have been using generic code all along. `List<T>`, `Option<T>` and
`Result<T, E>` are generic types, and `list::map`, `option::unwrap_or`
and most of `std::list` are generic functions. Ask `cheby doc list::map`
and you will see its type parameters:

```text
pub fn map<T, U>(xs: List<T>, f: fn(T) -> U) -> List<U>
```

## What a generic function can do

Inside `swap`, the values of type `A` could be anything, so the function
cannot do anything that only some types allow. It cannot add them, or
put them in a string. It can store them, return them, compare them with
`==` and hand them to other functions. That sounds limiting, but a
generic function can take a function as a parameter, and then it can do
everything that function can:

```cheby
fn apply_twice<T>(value: T, f: fn(T) -> T) -> T {
  f(f(value))
}

test "the caller brings the behaviour" {
  assert apply_twice(3, fn(n) { n * 10 }) == 300
  assert apply_twice("ho", fn(s) { s + "!" }) == "ho!!"
}
```

The limits are a promise too. From the signature alone you know that
`apply_twice` cannot invent a `T` of its own: whatever it returns came
from `value` and `f`.

## Generic types

Types take parameters the same way. A record or a variant type can hold
values of a type that its user chooses:

```cheby
/// A labelled box that holds anything.
type Crate<T> {
  label: String,
  content: T,
}

/// A tree whose nodes hold values of any one type.
type Tree<T> {
  Leaf,
  Node(Tree<T>, T, Tree<T>),
}

fn relabel<T>(crate: Crate<T>, label: String) -> Crate<T> {
  Crate { ..crate, label }
}

fn size<T>(tree: Tree<T>) -> Int {
  case tree {
    Leaf => 0
    Node(left, _, right) => size(left) + 1 + size(right)
  }
}

test "generic types" {
  let apples = Crate { label: "apples", content: 12 }
  let letters = Crate { label: "post", content: ["dear Sam", "hi"] }
  assert relabel(apples, "fruit") == Crate { label: "fruit", content: 12 }
  assert letters.content == ["dear Sam", "hi"]
  assert size(Node(Leaf, "b", Node(Leaf, "c", Leaf))) == 2
}
```

`Crate<Int>` and `Crate<List<String>>` are different types, built from
one declaration. A function that works on any crate takes a `Crate<T>`
with `T` as its own type parameter, as `relabel` does.

A generic type with functions around it is a **container**: a type that
holds values for you and offers operations on them, whatever they are.
`List` is one, and you will write one in the exercise.

## When Cheby cannot guess

Usually the arguments say what a type parameter is. Sometimes nothing
does: an empty list could be a list of anything. Then say it, either
with a type annotation on a `let`, or with `::<…>` after the function's
name, which Cheby programmers call the turbofish:

```cheby
import std::list

test "telling Cheby the type" {
  let none: List<Int> = []
  assert list::length(none) == 0
  assert list::length(list::new::<String>()) == 0
}
```

## Only top-level functions are generic

A function declared with `fn name<T>(…)` at the top of a module is
generic. An anonymous function bound with `let`, or a local `fn`, is
not: Cheby gives it exactly one type, fixed by its first use.

```text
let wrap = fn(x) { [x] }
let a = wrap(1)      // wrap is now fn(Int) -> List<Int>
let b = wrap("hi")   // error: expected Int, found String
```

When you need a helper that works for several types, make it a top-level
generic function.

## A glimpse of bounds

Sometimes a generic function needs to know something about its type, such
as how to put its values in order. `list::sort` is declared as
`fn sort<T: ops::Compare>(xs: List<T>) -> List<T>`: the `: ops::Compare`
is a **bound**, which says that `T` must be a type whose values can be
compared with `<`. Bounds belong to Cheby's interfaces, which have a
lesson of their own. In this exercise you will not need them.

## Summary

- A type parameter, as in `fn swap<A, B>(pair: (A, B)) -> (B, A)`, lets
  one function work for every type.
- Cheby infers the type parameters from the arguments. Where nothing
  tells, use an annotation or the turbofish: `list::new::<Int>()`.
- A generic function can store, return and compare its values, and call
  the functions it is given.
- Types can have parameters too: `type Crate<T> { label: String, content: T }`.
  `List`, `Option` and `Result` are such types.
- Only top-level functions are generic. Local functions have one type.
