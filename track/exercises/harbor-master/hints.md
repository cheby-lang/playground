# Hints

## Task 1

- `sorted_map::from_list` makes the table.
- For `next_tide`, `sorted_map::split` at the time gives the tide at that
  very time, if there is one, and the map of the later tides.
  `sorted_map::first` of that map is the next one.
- `sorted_map::range` includes its start and leaves out its end.

## Task 2

- `heap::from_list` makes a heap that pops the smallest first. A pair
  `(priority, name)` is compared by the priority first and the name next.
- `heap::pop` returns the smallest pair and the rest of the heap.
- `heap::to_list` gives the pairs in the order they would be popped.

## Task 3

- `ordered_map::insert` keeps the place of a key that is already there.
- `ordered_map::remove`, then a later `insert`, puts a key at the end.

## Task 4

- `sorted_multimap::from_list` and `sorted_multimap::get`.
- `sorted_multimap::to_list` gives each ship with the list of its crates,
  in key order.
