# Lists

A list holds any number of values of one type, in order. Lists are the
collection you will use most in Cheby, and the module `std::list` has a
function for almost everything you want to do with one.

## Writing a list

Write a list between square brackets, with commas between the elements:

```cheby
let primes = [2, 3, 5, 7]
let names = ["Ada", "Grace"]
let nothing: List<Int> = []
assert primes != []
assert names == ["Ada", "Grace"]
assert nothing == []
```

The type of `primes` is `List<Int>`: a list of `Int`. Every element of a
list has the same type, so `[1, "two"]` is a compile error. The empty list
`[]` fits any list type, and a type annotation says which one you mean when
nothing else does.

A list that does not fit on a line of 100 characters has one element per
line and a comma after the last one, as `cheby fmt` writes it:

```cheby
let planets = [
  "Mercury, the smallest",
  "Venus, the hottest",
  "Earth, the one with tea",
  "Mars, the red one",
  "Jupiter, the largest",
]
assert planets != []
```

## Lists never change

Like every value in Cheby, a list cannot be changed. A function that
"adds" an element gives you a new list and leaves the old one as it was:

```cheby
let small = [1, 2]
let bigger = list::push(small, 3)
assert small == [1, 2]
assert bigger == [1, 2, 3]
```

This costs less than it sounds. The new list shares most of its structure
with the old one, so adding an element at either end, reading an element
by its position, or cutting a list in two takes only a few steps, however
long the list is.

## Using `std::list`

The functions on lists live in the module `std::list`. Import it at the
top of your file, then call its functions with the module's name in front:

```cheby
//! Counting the stars on a flag.

import std::list

fn star_count(rows: List<Int>) -> Int {
  list::sum(rows, 0)
}

test "the stars of five rows" {
  assert star_count([6, 5, 6, 5, 6]) == 28
  assert list::length([6, 5, 6]) == 3
}
```

Cheby has no methods, so you write `list::length(rows)`, never
`rows.length()`. `list::sum` takes the number to start from as its second
argument, which here is `0`. To look up any function, run
`cheby doc list::sum`; `cheby doc std::list` lists them all.

## Building lists

You can add elements to a list as you write a new one. `..` spreads the
old list into the new one, and you write the new elements before or
after it:

```cheby
let middle = [2, 3]
assert [1, ..middle] == [1, 2, 3]
assert [..middle, 4] == [2, 3, 4]
```

`std::list` has functions that do the same, and more:

| Function                    | Result                                  |
| --------------------------- | --------------------------------------- |
| `list::prepend([2, 3], 1)`  | `[1, 2, 3]`                             |
| `list::push([2, 3], 4)`     | `[2, 3, 4]`                             |
| `list::append([1, 2], [3])` | `[1, 2, 3]`, one list after the other   |
| `list::range(1, 5)`         | `[1, 2, 3, 4]`, the end is not included |
| `list::repeat("ho", 3)`     | `["ho", "ho", "ho"]`                    |
| `list::reverse([1, 2, 3])`  | `[3, 2, 1]`                             |
| `list::take([1, 2, 3], 2)`  | `[1, 2]`                                |
| `list::drop([1, 2, 3], 2)`  | `[3]`                                   |

`list::range(start, end)` counts from `start` up to, but not including,
`end`. So `list::range(0, n)` has exactly `n` elements, and a range whose
end is not above its start is empty.

## Reading lists

A list may be empty, so a function that reads one element cannot promise
to find it. It returns an `Option`. `Option` is a type with two variants:
`Some(value)` holds a value, and `None` says there is none. The lesson
after the next is all about it. For now, read an `Option` with a `case`,
as you read any variant:

```cheby
let scores = [12, 40, 7]
let best = case list::max(scores) {
  Some(score) => "best: {score}"
  None => "no scores yet"
}
assert best == "best: 40"
```

These functions read one element:

```cheby
let scores = [12, 40, 7]
let no_scores: List<Int> = []
assert list::first(scores) == Some(12)
assert list::last(scores) == Some(7)
assert list::get(scores, 1) == Some(40)
assert list::get(scores, 3) == None
assert list::max(scores) == Some(40)
assert list::min(no_scores) == None
assert list::contains(scores, 7)
assert !list::is_empty(scores)
```

`list::get` counts positions from 0. A position outside the list,
negative ones included, gives `None`.

You can also take a list apart with a pattern in a `case`, as you did with
recursion: `[]` matches the empty list, and `[first, ..rest]` matches a
list with at least one element.

```cheby
let greeting = case ["Ada", "Grace"] {
  [] => "nobody is here"
  [only] => "hello, {only}"
  [first, ..] => "hello, {first} and friends"
}
assert greeting == "hello, Ada and friends"
```

## Passing a function

Many functions of `std::list` take another function and call it on each
element. `list::map` builds a list of the results, and `list::filter`
keeps the elements for which the function returns `True`:

```cheby
//! Working on every element.

import std::list

fn double(n: Int) -> Int {
  n * 2
}

fn is_even(n: Int) -> Bool {
  n % 2 == 0
}

test "map and filter" {
  assert list::map([1, 2, 3], double) == [2, 4, 6]
  assert list::filter([1, 2, 3, 4], is_even) == [2, 4]
}
```

Writing a named function for every small step gets tiresome. An
**anonymous function** is written right where it is needed, as
`fn(n) { n * 2 }`: the parameters between parentheses and the body between
braces. Its types come from the function you pass it to. The next exercise
is about anonymous functions; here they are just a short way to say "do
this to each element".

```cheby
let numbers = [3, 8, 1, 9]
assert list::map(numbers, fn(n) { n + 1 }) == [4, 9, 2, 10]
assert list::count(numbers, fn(n) { n > 2 }) == 3
assert list::any(numbers, fn(n) { n > 8 })
assert !list::all(numbers, fn(n) { n > 2 })
assert list::find(numbers, fn(n) { n > 5 }) == Some(8)
assert list::position(numbers, fn(n) { n > 5 }) == Some(1)
```

- `list::count` counts the elements for which the function returns `True`.
- `list::any` tells whether it returns `True` for at least one element,
  and `list::all` whether it does for every element. Both stop as soon as
  they know the answer. `list::all` of an empty list is `True`.
- `list::find` returns the first element that matches, and
  `list::position` its position, both as an `Option`.

## Lists of tuples

Lists of tuples are everywhere in the standard library. `list::zip` pairs
up two lists, and `list::enumerate` pairs each element with its position:

```cheby
assert list::zip(["a", "b"], [1, 2]) == [("a", 1), ("b", 2)]
assert list::enumerate(["x", "y"]) == [(0, "x"), (1, "y")]
```

An anonymous function can take a tuple apart right in its parameter list:

```cheby
let cargo = [("rum", 40), ("rope", 12), ("maps", 1)]
assert list::map(cargo, fn((name, _)) { name }) == ["rum", "rope", "maps"]
assert list::filter(cargo, fn((_, kilograms)) { kilograms > 10 }) == [("rum", 40), ("rope", 12)]
```

## Folding a list into one value

`list::fold` is the most general of the functions that take a function.
It walks the list from front to back and carries a value, the
**accumulator**, from one element to the next. You give it the list, the
accumulator's first value, and a function of two parameters: the
accumulator so far and the next element. The function returns the new
accumulator.

```cheby
let total = list::fold([4, 1, 5], 0, fn(sum, n) { sum + n })
assert total == 10
```

Step by step:

| Accumulator | Element | New accumulator |
| ----------- | ------- | --------------- |
| `0`         | `4`     | `4`             |
| `4`         | `1`     | `5`             |
| `5`         | `5`     | `10`            |

The accumulator does not have to be a number, or have the type of the
elements. It can be a string, a list or a tuple of several values:

```cheby
let (smallest, largest) = list::fold([4, 1, 5], (100, 0), fn((low, high), n) {
  let new_low = case n < low {
    True => n
    False => low
  }
  let new_high = case n > high {
    True => n
    False => high
  }
  (new_low, new_high)
})
assert smallest == 1
assert largest == 5
```

A parameter of an anonymous function may be a pattern, as `(low, high)` is
here: it takes the tuple apart as soon as it arrives.

`list::scan` is a fold that keeps every step. It returns the accumulator
after each element, so it gives running totals:

```cheby
assert list::scan([4, 1, 5], 0, fn(sum, n) { sum + n }) == [4, 5, 10]
```

## Summary

- A list `[a, b, c]` holds values of one type in order. A list of `Int`
  has the type `List<Int>`.
- Lists never change: `list::push`, `list::append`, `[..xs, x]` and the
  rest return new lists.
- `list::range(start, end)` counts up to `end`, without `end` itself.
- Functions that read one element, such as `list::first`, `list::get` and
  `list::max`, return an `Option`.
- `list::map`, `list::filter`, `list::count`, `list::any`, `list::all`,
  `list::find` and `list::position` take a function, which can be written
  in place as `fn(x) { … }`.
- `list::zip` and `list::enumerate` make lists of tuples.
- `list::fold` combines a list into one value through an accumulator, and
  `list::scan` keeps each step of the fold.
