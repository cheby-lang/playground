# Sets

A set is a collection of values in which each value is either present or
not. It cannot hold a value twice, and it has no order. You use a set when
the question is "is this one of them?", or when you need to compare
groups: what two groups share, what one has that the other lacks.

## Making a set

The type `set::Set<T>` and its functions are in `std::set`.
`set::from_list` makes a set from a list, and a value that comes more than
once in the list is in the set once:

```cheby
let fruit = set::from_list(["apple", "pear", "apple", "plum"])
let nothing: set::Set<String> = set::new()
assert set::size(fruit) == 3
assert set::is_empty(nothing)
```

As with maps, an empty set needs its type written out when nothing else
says what it holds. The values of a set can be of any type that `==`
compares.

## Asking and changing

`set::contains` tells whether a value is in the set. It is fast whatever
the size of the set, while `list::contains` has to look at the elements
one by one.

`set::insert` and `set::remove` return a new set. Inserting a value that is
already there, or removing one that is not, gives back the same set:

```cheby
let fruit = set::from_list(["apple", "pear"])
let more = set::insert(fruit, "plum")
let same = set::insert(more, "plum")
assert set::contains(more, "plum")
assert !set::contains(fruit, "plum")
assert set::size(same) == 3
assert set::remove(more, "plum") == fruit
```

Two sets are `==` when they hold the same values, whatever the order in
which the values went in.

## Combining sets

The four classic questions about two sets each have a function:

| Function                  | The values…                              |
| ------------------------- | ---------------------------------------- |
| `set::union(a, b)`        | in `a`, in `b`, or in both               |
| `set::intersection(a, b)` | in both `a` and `b`                      |
| `set::difference(a, b)`   | in `a` but not in `b`                    |
| `set::is_subset(a, b)`    | `True` when every value of `a` is in `b` |

```cheby
let ana = set::from_list(["chess", "piano", "tennis"])
let ben = set::from_list(["tennis", "drums"])
let either = set::union(ana, ben)
let both = set::intersection(ana, ben)
let only_ana = set::difference(ana, ben)
assert either == set::from_list(["chess", "piano", "tennis", "drums"])
assert both == set::from_list(["tennis"])
assert only_ana == set::from_list(["chess", "piano"])
assert set::is_subset(both, ana)
assert !set::is_subset(ana, ben)
```

`set::difference` is the only one of the three where the order of the
arguments matters: `set::difference(ben, ana)` is the set of `"drums"`.
The empty set is a subset of every set, and every set is a subset of
itself.

## Working on every value

Sets have the functions you know from lists: `set::filter`, `set::map`,
`set::fold`, `set::any`, `set::all` and `set::count`. `set::map` returns a
set, so results that come out equal are merged into one:

```cheby
let words = set::from_list(["cat", "dog", "emu", "horse"])
let lengths = set::map(words, string::length)
assert lengths == set::from_list([3, 5])
assert set::count(words, fn(word) { string::length(word) == 3 }) == 3
```

## Sets have no order

Like a map, a set goes through its values in an order that can change
between runs and between targets. `set::to_list` and `set::fold` follow
that order, so use them only where the order cannot show, such as in a
sum. When you need the values in order, use `set::to_sorted_list`:

```cheby
let fruit = set::from_list(["pear", "apple", "plum"])
assert set::to_sorted_list(fruit) == ["apple", "pear", "plum"]
```

To remove the repeated elements of a list and keep the order of the rest,
there is `list::unique`, which needs no set at all:

```cheby
assert list::unique([3, 1, 3, 2, 1]) == [3, 1, 2]
```

## Summary

- `set::Set<T>` holds each value at most once, in no order.
- `set::from_list`, `set::insert` and `set::remove` build sets, and
  `set::contains` asks about one value, quickly.
- `set::union`, `set::intersection`, `set::difference` and
  `set::is_subset` compare two sets.
- `set::map` merges values that come out equal.
- Use `set::to_sorted_list` whenever order matters.
