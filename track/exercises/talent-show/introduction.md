# Sorting

Putting things in order is one of the oldest jobs of a computer. In Cheby
the job has two parts: `list::sort` and `list::sort_with` do the sorting,
and a **comparison** says which of two values goes first. This lesson is
mostly about writing comparisons.

## Sorting values that have an order

Numbers, strings, `Bool`, lists and tuples have an order of their own,
their **natural order**. `list::sort` puts a list of them in that order,
smallest first:

```cheby
assert list::sort([3, 1, 2]) == [1, 2, 3]
assert list::sort(["pear", "apple", "fig"]) == ["apple", "fig", "pear"]
assert list::sort([True, False]) == [False, True]
assert list::sort([(2, "b"), (1, "z"), (2, "a")]) == [(1, "z"), (2, "a"), (2, "b")]
```

Tuples and lists compare element by element: the first elements decide,
and only when they are equal do the second ones count, and so on.

Strings compare by their code points. All upper-case English letters come
before all lower-case ones, so `"Zebra"` sorts before `"apple"`. Compare
`string::lowercase` of both when case should not matter.

## Order

A comparison of two values gives one of the three values of the built-in
type `Order`: `Less` when the first value goes first, `Greater` when the
second does, and `Equal` when neither does. Every type with an order has
a `compare` function in its module:

```cheby
assert int::compare(1, 2) == Less
assert int::compare(2, 2) == Equal
assert string::compare("b", "a") == Greater
```

The operators `<`, `<=`, `>` and `>=` ask the same question and give a
`Bool`. `Order` is a variant type like any other, so you can `case` on it.

## Sorting your own way

`list::sort_with(xs, by)` sorts by a comparison function `by` of type
`fn(T, T) -> Order`. To sort words by their length, compare their lengths:

```cheby
let words = ["kiwi", "fig", "banana"]
let by_length = fn(a, b) { int::compare(string::length(a), string::length(b)) }
assert list::sort_with(words, by_length) == ["fig", "kiwi", "banana"]
```

To sort the other way round, turn the comparison around. Either swap the
arguments, or pass the result through `order::reverse`, which swaps `Less`
and `Greater`:

```cheby
let longest_first = fn(a, b) {
  order::reverse(int::compare(string::length(a), string::length(b)))
}
assert list::sort_with(["kiwi", "fig", "banana"], longest_first) == ["banana", "kiwi", "fig"]
```

## Breaking ties

Often the first thing you compare is equal, and a second thing should
decide. `order::then(first, next)` returns `first` unless it is `Equal`.
When it is `Equal`, it calls the function `next` and returns its result.
`next` is a function, so the second comparison only runs when it is
needed:

```cheby
let by_length_then_alphabet = fn(a, b) {
  int::compare(string::length(a), string::length(b))
  |> order::then(_, fn() { string::compare(a, b) })
}
let words = ["pear", "fig", "kiwi", "apple", "date"]
let sorted = list::sort_with(words, by_length_then_alphabet)
assert sorted == ["fig", "date", "kiwi", "pear", "apple"]
```

Chain as many `order::then` as you need, one per tie-breaker.

## Stable sorting

Both sorts of `std::list` are **stable**: elements that compare `Equal`
stay in the order they had. That is often just what you want. Sorting a
queue of people by age keeps those of the same age in the order they
queued:

```cheby
let queue = [("Ola", 30), ("Bea", 25), ("Ari", 30)]
let by_age = fn(a, b) {
  let (_, age_a) = a
  let (_, age_b) = b
  int::compare(age_a, age_b)
}
assert list::sort_with(queue, by_age) == [("Bea", 25), ("Ola", 30), ("Ari", 30)]
```

## The largest and the smallest

You do not need to sort a list to find its largest element. `list::max`
and `list::min` use the natural order, and `list::max_with` and
`list::min_with` take a comparison:

```cheby
let words = ["kiwi", "fig", "banana"]
let by_length = fn(a, b) { int::compare(string::length(a), string::length(b)) }
assert list::max(words) == Some("kiwi")
assert list::max_with(words, by_length) == Some("banana")
assert list::min_with(words, by_length) == Some("fig")
```

Among equal elements, `max` returns the last and `min` the first.

## An order for your own type

A type of your own gets a natural order when its module has a function
named `compare` that takes two values of the type and returns an `Order`.
Then `list::sort`, `list::max` and the operators `<` and `>` work on it as
on numbers:

```cheby
//! Playing cards, ordered by rank and then by suit.

import std::int
import std::list
import std::order
import std::string

type Card {
  rank: Int,
  suit: String,
}

/// The natural order of cards.
fn compare(a: Card, b: Card) -> Order {
  int::compare(a.rank, b.rank)
  |> order::then(_, fn() { string::compare(a.suit, b.suit) })
}

test "cards in order" {
  let ace = Card { rank: 14, suit: "spades" }
  let two = Card { rank: 2, suit: "hearts" }
  assert two < ace
  assert list::sort([ace, two]) == [two, ace]
  assert list::max([two, ace]) == Some(ace)
}
```

This works through the interface `Compare`, which you will meet again in
the lesson on interfaces: any type whose module has such a `compare` has
an order.

## Summary

- `list::sort` sorts by the natural order of numbers, strings, `Bool`,
  lists, tuples, and types whose module has a `compare`.
- A comparison returns an `Order`: `Less`, `Equal` or `Greater`.
- `list::sort_with` sorts by any comparison; `order::reverse` turns one
  around and `order::then` adds a tie-breaker.
- Sorting is stable: equal elements keep their order.
- `list::max_with` and `list::min_with` find the extremes by a comparison.
