# Interfaces

Cheby has no methods and no classes. Data lives in types, and behaviour lives in functions
of modules. That raises a question: how can one function work with many types? `list::sort`
sorts numbers, strings and dates. String interpolation writes `{x}` for any `x` that knows
how to show itself. The answer is **interfaces**.

## What an interface is

An interface is a list of function signatures written in terms of `Self`, the type that will
satisfy it. The prelude has one you have used all along:

```text
pub interface Show {
  fn show(value: Self) -> String
}
```

A type satisfies `Show` when **the module that declares the type** also has a function
`show` that takes that type and returns a `String`. Nothing else is needed: there is no
`impl` and no `implements`. Interfaces are structural: a type that has the right function
satisfies the interface.

```cheby
/// A temperature in tenths of a degree.
pub type Temperature {
  Temperature(Int),
}

/// Makes `Temperature` satisfy `Show`.
pub fn show(t: Temperature) -> String {
  let Temperature(tenths) = t
  let whole = tenths / 10
  let tenth = tenths % 10
  "{whole}.{tenth} °C"
}

test "a temperature interpolates" {
  let today = Temperature(215)
  assert "It is {today}" == "It is 21.5 °C"
}
```

Without `show`, `"{today}"` would not compile. With it, interpolation calls it.

Three rules decide whether a function counts:

- **It must be in the type's own module.** A `show` for `Temperature` written in another
  module does not count. That keeps the answer to "does `T` satisfy `Show`?" the same
  everywhere.
- **It must be at least as visible as the type.** For a `pub` type, only a `pub` function
  counts. A package-visible `show` beside a `pub` type does not count. Code that needs
  `Show` for the type then fails to compile, and the error points at that `show`.
- **A module satisfies an interface for one type only.** Function names in a module are
  unique, so a module cannot have two functions called `show`. Two types that both need
  `show` live in two modules, which is the usual Cheby layout anyway: one module per
  important type.

## Operators are interfaces too

`std::ops` declares the interfaces behind the operators:

| Interface | Function                                | Operators                            |
| --------- | --------------------------------------- | ------------------------------------ |
| `Add`     | `fn add(a: Self, b: Self) -> Self`      | `a + b`                              |
| `Sub`     | `fn sub(a: Self, b: Self) -> Self`      | `a - b`                              |
| `Mul`     | `fn mul(a: Self, b: Self) -> Self`      | `a * b`                              |
| `Div`     | `fn div(a: Self, b: Self) -> Self`      | `a / b`                              |
| `Rem`     | `fn rem(a: Self, b: Self) -> Self`      | `a % b`                              |
| `Neg`     | `fn neg(a: Self) -> Self`               | `-a`                                 |
| `Compare` | `fn compare(a: Self, b: Self) -> Order` | `a < b`, `a <= b`, `a > b`, `a >= b` |

Give your type `add` and `compare`, and `+`, `<`, `list::sum`, `list::sort` and `list::max`
all work on it:

```cheby
import std::int
import std::list

/// A sum of money in pennies.
pub type Money {
  Money(Int),
}

pub fn add(a: Money, b: Money) -> Money {
  let Money(x) = a
  let Money(y) = b
  Money(x + y)
}

pub fn compare(a: Money, b: Money) -> Order {
  let Money(x) = a
  let Money(y) = b
  int::compare(x, y)
}

test "money adds and sorts" {
  assert Money(5) + Money(7) == Money(12)
  assert Money(5) < Money(7)
  assert list::sort([Money(9), Money(1)]) == [Money(1), Money(9)]
  assert list::sum([Money(1), Money(2)], Money(0)) == Money(3)
}
```

`compare` returns an `Order`: `Less`, `Equal` or `Greater`. `==` is not an interface. It
always compares values field by field and cannot be changed.

## Declaring your own

An interface declaration lists signatures without bodies. The names of the parameters say what
each one is for, and the function that satisfies the interface may use other names:

```cheby
pub interface Pet {
  fn name(pet: Self) -> String
  fn legs(pet: Self) -> Int
}
```

Every function must take `Self` in at least one parameter, so that Cheby can find the type
from the arguments. An interface has no default implementations and no type parameters.

An interface can **embed** others. `interface Pet: Show { … }` requires `show` as well as
its own functions, so every `Pet` can be interpolated. To embed several, join them with `+`:
`interface Number: ops::Add + ops::Compare`.

## Bounds

A generic function names a type parameter, such as `T`, and can say what `T` must satisfy.
That is a **bound**, written after a colon. Inside the function, the bound's functions are
called through the interface's name:

```cheby
import std::list
import std::ops
import std::string

/// Writes every item, separated by commas.
pub fn describe<T: Show>(items: List<T>) -> String {
  items
  |> list::map(_, fn(item) { Show::show(item) })
  |> string::join(_, ", ")
}

/// The largest item, written out, or "nothing".
pub fn best<T: Show + ops::Compare>(items: List<T>) -> String {
  case list::max(items) {
    Some(top) => "{top}"
    None => "nothing"
  }
}

test "bounded functions" {
  assert describe([1, 2, 3]) == "1, 2, 3"
  assert describe(["a", "b"]) == "a, b"
  assert best([3, 9, 4]) == "9"
  assert best(list::new::<Int>()) == "nothing"
}
```

`Show::show(item)` calls the `show` of whatever type `T` turns out to be. An interface
declared in another module is named through that module, as in `pet::Pet::name(x)`. With a
bound, operators and interpolation work on `T` too, which is why `{top}` works above.

An interface function is also a value: `list::map(items, Show::show)` does the same as the
closure above.

Some types satisfy an interface only for some contents. `List<T>` satisfies `Show` when `T`
does, so `describe([[1, 2], [3]])` works, and gives `[1, 2], [3]`.

## `dyn` values

A bound fixes one type per call: a `List<T>` holds values of a single type `T`. To mix types
in one list, use `dyn`. A value of type `dyn Show` is any value whose type satisfies
`Show`, packed together with that type's functions:

```cheby
import std::list

test "a list of different things" {
  let things: List<dyn Show> = [42, "forty-two", 4.2, True]
  let texts = list::map(things, fn(thing) { "{thing}" })
  assert texts == ["42", "forty-two", "4.2", "True"]
}
```

A value becomes `dyn` where a `dyn` type is expected: in an annotated `let`, as an argument,
or as an element of a list whose type is known. Without such a hint nothing converts, so
`let mixed = [42, "forty-two"]` is a type error. The conversion happens one value at a time:
a `List<Int>` is never a `List<dyn Show>`, but `list::map(numbers, fn(n) -> dyn Show { n })`
converts each element.

`dyn I` itself satisfies `I`, so every bounded function accepts a `List<dyn I>` as well.
Two `dyn` values are `==` when they hold values of the same type that are equal.

Not every interface can be `dyn`: `Self` may only be the first parameter of each function.
`Compare` takes `Self` twice, and two `dyn` values might not have the same type, so
`dyn ops::Compare` does not exist.

## Bound or `dyn`?

| Use a bound, `T: I`, when …                | Use `dyn I` when …                            |
| ------------------------------------------ | --------------------------------------------- |
| each call works with one type              | one collection mixes several types            |
| you need `Self` twice, as in `Compare`     | the type is only known while the program runs |
| speed matters: the compiler may specialise | a little indirection is fine                  |

## Summary

- An interface lists functions over `Self`. A type satisfies it when its own module has those
  functions, at least as visible as the type. No declaration says so.
- A module can satisfy an interface for one type, so each such type gets its own module.
- `Show` drives interpolation, and the interfaces of `std::ops` drive `+`, `<` and the
  other operators, and with them `list::sort` and `list::sum`.
- `interface A: B + C` embeds other interfaces.
- A bound, `fn f<T: I>(…)`, lets a generic function call `I::f(x)` on its values.
- `dyn I` holds a value of any type that satisfies `I`, so different types can share a list.
  A value converts to it where `dyn I` is expected.
