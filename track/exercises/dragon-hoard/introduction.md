# Maps

A map stores values under keys, so that you can find a value again from
its key: the price of each item in a shop, the score of each player, the
number of each kind of coin. The module `std::map` has the type `Map`
and the functions that work on it.

## The type of a map

A map with keys of type `K` and values of type `V` has the type
`map::Map<K, V>`. A map from names to scores is a
`map::Map<String, Int>`. Like every type of a standard-library module, it
is written with its module's name, after `import std::map`.

Each key is in a map at most once. Keys can be of any type that `==`
compares, such as `Int`, `String`, tuples or a type of your own, and
values can be of any type at all.

## Making a map

`map::new()` makes an empty map, and `map::from_list` makes one from a
list of key and value pairs:

```cheby
let empty: map::Map<String, Int> = map::new()
let ages = map::from_list([("Ada", 36), ("Grace", 85)])
assert map::size(empty) == 0
assert map::size(ages) == 2
```

The empty map needs its type written out, because nothing else says what
its keys and values are. When a key comes twice in the list, the last
value wins:

```cheby
let scores = map::from_list([("Pip", 1), ("Pip", 7)])
assert map::get(scores, "Pip") == Some(7)
```

## Looking things up

A key may be missing, so `map::get` returns an `Option`. When there is a
sensible value for a missing key, `map::get_or` gives it instead:

```cheby
let stock = map::from_list([("apples", 12), ("pears", 0)])
assert map::get(stock, "apples") == Some(12)
assert map::get(stock, "plums") == None
assert map::get_or(stock, "plums", 0) == 0
assert map::has_key(stock, "pears")
assert !map::is_empty(stock)
```

## Changing a map

A map never changes. The functions that "change" one return a new map,
and the old map stays as it was:

```cheby
let before = map::from_list([("apples", 12)])
let after = map::insert(before, "pears", 4)
assert map::size(before) == 1
assert map::size(after) == 2
```

- `map::insert(m, key, value)` stores `value` under `key`, replacing any
  value that was there.
- `map::remove(m, key)` leaves `key` out. A missing key is no error: the
  map comes back unchanged.
- `map::upsert(m, key, update)` calls `update` with the value under `key`,
  as an `Option`, and stores what `update` returns.

`map::upsert` is the tool for "change the value, or start one when there is
none", such as counting:

```cheby
let votes = map::from_list([("tea", 2)])
let add_vote = fn(count) {
  case count {
    Some(n) => n + 1
    None => 1
  }
}
let more_votes = map::upsert(votes, "tea", add_vote)
let even_more = map::upsert(more_votes, "coffee", add_vote)
assert map::get(even_more, "tea") == Some(3)
assert map::get(even_more, "coffee") == Some(1)
```

Counting is so common that `map::frequencies` does it for a whole list:

```cheby
let counts = map::frequencies(["tea", "coffee", "tea"])
assert counts == map::from_list([("tea", 2), ("coffee", 1)])
```

As that shows, two maps are `==` when they hold the same keys with the
same values.

## Working on every entry

Many functions of `std::list` have a twin in `std::map`. The function you
pass to the twin takes the key and the value as two parameters:

```cheby
let prices = map::from_list([("apple", 30), ("melon", 250), ("fig", 80)])
let doubled = map::map_values(prices, fn(_, price) { price * 2 })
let cheap = map::filter(prices, fn(_, price) { price < 100 })
let total = map::fold(prices, 0, fn(sum, _, price) { sum + price })
assert map::get(doubled, "fig") == Some(160)
assert map::size(cheap) == 2
assert total == 360
assert map::any(prices, fn(name, _) { name == "melon" })
```

`map::merge(a, b)` returns a map with the entries of both. When a key is
in both, the value from `b` wins.

## The order of a map

A map has no order of its own. `map::keys`, `map::values`, `map::to_list`
and `map::fold` go through the entries in an order that can change from
one run of a program to the next, and between the native and the
JavaScript target. So never let a result depend on that order. When you
need the entries in order, ask for them sorted:

```cheby
let prices = map::from_list([("melon", 250), ("apple", 30), ("fig", 80)])
let sorted = map::to_sorted_list(prices)
assert sorted == [("apple", 30), ("fig", 80), ("melon", 250)]
```

A sum, a count or a size does not depend on the order, so `map::fold` is
fine for those.

## Naming a type

`map::Map<String, Int>` is long to write in every signature. A **type
alias** gives a type a shorter name:

```cheby
//! A type alias for a map.

import std::map

/// The number of goals of each player.
type Goals = map::Map<String, Int>

fn top_scorer_goals(goals: Goals) -> Int {
  map::fold(goals, 0, fn(best, _, count) {
    case count > best {
      True => count
      False => best
    }
  })
}

test "an alias is the same type" {
  let goals: map::Map<String, Int> = map::from_list([("Kim", 3), ("Lou", 5)])
  assert top_scorer_goals(goals) == 5
}
```

`Goals` and `map::Map<String, Int>` are the same type, so a value of one
can go wherever the other is expected.

## Summary

- `map::Map<K, V>` stores values of type `V` under keys of type `K`, each
  key once.
- `map::new`, `map::from_list` and `map::frequencies` make maps.
- `map::get` returns an `Option`. `map::get_or` takes a default.
- `map::insert`, `map::remove` and `map::upsert` return new maps.
- `map::fold`, `map::map_values`, `map::filter` and `map::merge` work on
  every entry.
- A map has no order. Use `map::to_sorted_list` when order matters.
- `type Name = …` names a type.
