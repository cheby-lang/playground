# Harbor Master

Port Saltwick is a small harbour with big ambitions. Fishing boats,
ferries and the odd tall ship come and go all day, and the harbour master,
Captain Imogen Gale, keeps track of it all from the tower at the end of
the quay. She asks you for four tools, each built on a different
collection, in `src/harbor.cheby`.

Times in the harbour are minutes after midnight: `390` is 6:30.

## 1. The tide table

The tide table lists when the tide is high, as pairs of a time and the
height of the water in centimetres. Write `tide_table`, which makes a
sorted map from time to height out of those pairs.

Write `next_tide`, which returns the first high tide at or after a time,
as a pair of its time and height, or `None` when the table has no such
tide.

Write `tides_between`, which returns every high tide at or after a start
time and before an end time, in order.

```cheby
let table = harbor::tide_table([(1110, 410), (375, 390), (1850, 402)])
assert harbor::next_tide(table, 400) == Some((1110, 410))
assert harbor::tides_between(table, 0, 1200) == [(375, 390), (1110, 410)]
```

## 2. The docking queue

Ships wait outside the harbour mouth to dock. Each waiting ship is a pair
of a priority and its name. The lower the priority number, the sooner the
ship docks: a ferry full of passengers has priority `1`, a yacht `5`.
Ships with the same priority dock in the alphabetical order of their
names.

Write `waiting`, which makes a heap of the waiting ships, and `dock_next`,
which returns the name of the next ship to dock together with the queue
without it, or `None` when no ship is waiting. Then write
`docking_order`, the names of all the waiting ships in the order they will
dock.

```cheby
let queue = harbor::waiting([(5, "Lady Jane"), (1, "Island Ferry"), (3, "Kestrel")])
let assert Some((first, rest)) = harbor::dock_next(queue)
assert first == "Island Ferry"
assert harbor::docking_order(rest) == ["Kestrel", "Lady Jane"]
```

## 3. The berth log

When a ship docks, it gets a numbered berth, and the berth log records the
ship and its berth. Captain Gale reads the log in the order the ships
came in.

- `empty_log` returns a log with no ship in it.
- `arrive` records a ship at a berth. A ship that is already in the log
  has been moved to another berth: it keeps its place in the log with its
  new berth.
- `depart` takes a ship out of the log. If it comes back later, it is a
  new arrival.
- `berths` lists the ships and their berths in the order of the log.

```cheby
let log = harbor::empty_log()
  |> harbor::arrive(_, "Kestrel", 4)
  |> harbor::arrive(_, "Island Ferry", 1)
  |> harbor::arrive(_, "Kestrel", 6)
assert harbor::berths(log) == [("Kestrel", 6), ("Island Ferry", 1)]
```

## 4. The cargo manifest

Every crate unloaded on the quay is written down as a pair of the ship it
came from and what is in it. Write `manifest`, which makes a sorted
multimap from ship to crates out of those pairs.

Write `cargo_of`, the crates of one ship in the order they were
unloaded, and `crate_counts`, which returns each ship with its number of
crates, in the alphabetical order of the ships.

```cheby
let crates = [("Kestrel", "herring"), ("Lady Jane", "wine"), ("Kestrel", "cod")]
let cargo = harbor::manifest(crates)
assert harbor::cargo_of(cargo, "Kestrel") == ["herring", "cod"]
assert harbor::crate_counts(cargo) == [("Kestrel", 2), ("Lady Jane", 1)]
```
