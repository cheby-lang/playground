# More collections

Lists, maps and sets cover most needs. For the rest, the standard library
has collections that keep their contents in a useful order, or that hold
several values under one key. Each lives in a module of its own:

| Module                  | Type                    | Holds                    | Order              |
| ----------------------- | ----------------------- | ------------------------ | ------------------ |
| `std::sorted_map`       | `SortedMap<K, V>`       | one value per key        | by key             |
| `std::sorted_set`       | `SortedSet<T>`          | values, each once        | by value           |
| `std::ordered_map`      | `OrderedMap<K, V>`      | one value per key        | by first insertion |
| `std::ordered_set`      | `OrderedSet<T>`         | values, each once        | by first insertion |
| `std::multimap`         | `Multimap<K, V>`        | a list of values per key | none               |
| `std::sorted_multimap`  | `SortedMultimap<K, V>`  | a list of values per key | by key             |
| `std::ordered_multimap` | `OrderedMultimap<K, V>` | a list of values per key | by first insertion |
| `std::heap`             | `Heap<T>`               | values, repeats kept     | smallest first     |

They all share the names you know from `std::map` and `std::set`: `new`,
`from_list`, `insert`, `remove`, `get`, `size`, `to_list`, `fold` and
the rest. This lesson shows what each adds.

## Sorted maps and sets

A sorted map keeps its keys in order, so it can answer questions about
order that a `Map` cannot: the smallest key, the largest, the keys in a
range. Its keys must have a natural order, like the elements that
`list::sort` sorts.

```cheby
let heights = sorted_map::from_list([("Ben", 182), ("Ada", 165), ("Cleo", 171)])
assert sorted_map::keys(heights) == ["Ada", "Ben", "Cleo"]
assert sorted_map::first(heights) == Some(("Ada", 165))
assert sorted_map::last(heights) == Some(("Cleo", 171))
assert sorted_map::get(heights, "Ben") == Some(182)
```

`sorted_map::range(m, start, end)` returns the entries whose keys are at
least `start` and less than `end`, in order. `sorted_map::split(m, key)`
cuts the map in three: the entries below `key`, the value at `key`, if
any, and the entries above it.

```cheby
let bus_times = sorted_map::from_list([(480, "8:00"), (510, "8:30"), (555, "9:15")])
assert sorted_map::range(bus_times, 500, 560) == [(510, "8:30"), (555, "9:15")]
let (before, at, after) = sorted_map::split(bus_times, 510)
assert sorted_map::keys(before) == [480]
assert at == Some("8:30")
assert sorted_map::first(after) == Some((555, "9:15"))
```

`std::sorted_set` does the same for a set. It has `first`, `last`,
`range` and `split`, and its `to_list` gives the values in order.

```cheby
let seats = sorted_set::from_list([12, 3, 7])
assert sorted_set::to_list(seats) == [3, 7, 12]
assert sorted_set::range(seats, 5, 100) == [7, 12]
```

## Ordered maps and sets

An ordered map keeps its entries in the order their keys first went in.
Storing a new value under a key that is already there keeps the key's
place. Removing a key and inserting it again puts it at the end:

```cheby
let queue = ordered_map::from_list([("Zoe", 2), ("Abe", 1)])
let with_mo = ordered_map::insert(queue, "Mo", 4)
let zoe_again = ordered_map::insert(with_mo, "Zoe", 5)
assert ordered_map::keys(zoe_again) == ["Zoe", "Abe", "Mo"]
let zoe_back = ordered_map::insert(ordered_map::remove(zoe_again, "Zoe"), "Zoe", 6)
assert ordered_map::keys(zoe_back) == ["Abe", "Mo", "Zoe"]
```

Use one when the order in which things happened matters, as in a log.
`std::ordered_set` does the same for sets.

## Multimaps

A multimap holds a list of values under each key. `insert` adds a value
to the key's list instead of replacing it, and `get` returns the list,
which is `[]` for a key that is not there:

```cheby
let books = sorted_multimap::from_list([("Le Guin", "Earthsea"), ("Pratchett", "Mort")])
let more = sorted_multimap::insert(books, "Le Guin", "The Dispossessed")
assert sorted_multimap::get(more, "Le Guin") == ["Earthsea", "The Dispossessed"]
assert sorted_multimap::get(more, "Tolkien") == []
assert sorted_multimap::size(more) == 2
assert sorted_multimap::count(more) == 3
```

`size` counts the keys and `count` counts the values. The values of a key
stay in the order they went in. `std::multimap` keeps its keys in no
order, like `Map`, and `std::ordered_multimap` in insertion order.

## Heaps

A heap is a priority queue: you push values in any order, and pop them
out smallest first. It is quicker than sorting the whole list again each
time something new arrives.

```cheby
let tasks = heap::from_list([3, 1, 2])
let more = heap::push(tasks, 0)
assert heap::peek(more) == Some(0)
let assert Some((first, rest)) = heap::pop(more)
assert first == 0
assert heap::size(rest) == 3
assert heap::to_list(rest) == [1, 2, 3]
```

`heap::pop` returns the first value together with the heap without it, or
`None` when the heap is empty. (`let assert` takes a value apart and
panics when the pattern does not match, which suits a test.)
`heap::to_list` gives the values in the order repeated pops would.
`heap::new_max` and `heap::from_list_max` make a heap that pops the largest
value first.

A heap orders its values by their natural order. To give each value a
priority, push tuples `(priority, value)`. The heap then pops the smallest
priority first, and breaks ties by the value.

## Naming the types

The types of these modules are named with their module, as `Map` is:
`sorted_map::SortedMap<String, Int>`, `heap::Heap<(Int, String)>`.

## Summary

- `std::sorted_map` and `std::sorted_set` keep their contents in order,
  with `first`, `last`, `range` and `split`.
- `std::ordered_map` and `std::ordered_set` keep the order of first
  insertion.
- Multimaps hold a list of values per key, and `get` returns `[]` for a
  missing key.
- `std::heap` pops its smallest value first, or its largest with
  `new_max`; tuples give values a priority.
