# Starship Quartermaster

The freighter _Dandelion_ is three months out from Ceres with a crew of
six and a hold full of everything six people need to stay alive and
reasonably cheerful. The ship's old stores computer has given up, and the
captain has made you quartermaster. The crew will keep typing commands at
the stores console as they always have; you write the program behind it,
in `src/stores.cheby`.

The stores are a map from the name of an item to the number of pieces
aboard, and the file names that type `Stores`. An item with no pieces left
is not in the map. The file also has the type `Command` for the three
commands of the console.

## Reading commands

A command is one line of text, made of words separated by whitespace:

| Line                   | Command              |
| ---------------------- | -------------------- |
| `load <amount> <item>` | `Load(item, amount)` |
| `use <amount> <item>`  | `Use(item, amount)`  |
| `jettison <item>`      | `Jettison(item)`     |

The command word may be in any case. The item is all the words after the
amount, or after `jettison`, joined with single spaces and in lower case,
so `LOAD 3  Freeze-Dried   Peas` loads 3 `freeze-dried peas`. The amount
is a whole number of at least 1.

Write `parse`, which reads a line and returns its command, or an error
message for the first of these problems that the line has:

| Problem                                        | Message                |
| ---------------------------------------------- | ---------------------- |
| the line has no words                          | `empty command`        |
| the first word is not a command                | `unknown command: fly` |
| `load` or `use` with nothing after it          | `missing amount`       |
| the amount is not a whole number of at least 1 | `bad amount: two`      |
| no item                                        | `missing item`         |

The unknown command and the bad amount are quoted as they were typed.

```cheby
assert stores::parse("load 12 oxygen") == Ok(stores::Load("oxygen", 12))
assert stores::parse("use two oxygen") == Err("bad amount: two")
```

## Carrying out commands

Write `apply`, which carries out one command on the stores:

- `Load` adds the pieces.
- `Use` takes the pieces away. When there are fewer pieces aboard than
  needed, it fails with a message such as
  `not enough oxygen: 3 aboard, 5 needed`.
- `Jettison` takes the item out of the stores. When there is none of it
  aboard, it fails with `no oxygen aboard`.

## Running a log

At the end of each shift the console sends you the shift's commands, one
per line. Write `run`, which carries out the commands of a log in order,
starting from the given stores. Blank lines are skipped. At the first line
that cannot be read or carried out, `run` stops and fails with `line N: `
followed by that line's message. The lines of the log are numbered from 1,
and blank lines count.

```cheby
let log = "load 10 oxygen\n\nuse 4 oxygen\nuse 7 oxygen"
let result = stores::run(map::new(), log)
assert result == Err("line 4: not enough oxygen: 6 aboard, 7 needed")
```

## Shortages

The captain keeps the minimum that the ship should carry of each item, as
a map from item to number of pieces. Write `shortages`, which returns each
item that is below its minimum, with how many pieces are missing, in the
alphabetical order of the items.

## The mass of the stores

The engines need the mass of everything aboard. The ship's catalogue maps
each item to the mass of one piece, in kilograms. Write `total_mass`,
which returns the mass of the stores, or fails with `unknown mass: <item>`
when an item aboard is not in the catalogue. When several items are
missing from the catalogue, the message names the first of them in
alphabetical order, so that it is the same on every run.

## The manifest

Write `manifest`, the printed list of the stores: one line for each item,
in alphabetical order, with a line break between lines. A line has two
parts. The first is the item's name, padded with dots on the right to 16
characters. The second is the number of pieces, padded with dots on the
left to 6 characters:

```text
oxygen..............12
water tanks..........4
```

A name or number too long for its part is not cut; it pushes the line
wider. Empty stores have the manifest `(empty)`.
