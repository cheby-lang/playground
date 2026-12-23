# Instructions

Everything that lands on the island of Little Skerry goes through the customs house, a hut with a
stove and a very long table. Odile runs it. Each parcel has a slip that says what is inside, and
Odile opens the parcel and compares. A thing that is not on the slip stays on the table. A thing
on the slip that is not in the parcel gets a raised eyebrow.

Odile's own program is a parcel too, and its slip is `cheby.toml`. You find it in a tab of its own,
beside the program. The officer before her left the slip as it is, and it is not right.

## 1. The stamp

Each year has a stamp of another colour. Whoever starts the program puts the colour into the
environment variable `SKERRY_STAMP`. Write `stamp`, which gives the colour, or `"blue"` when the
variable is not set.

The compiler will not have it at first: read what it says, and correct the slip. It should list
what the program needs and nothing else, so take out what is wrong too. As long as there is
something on it that nothing uses, the Output tab shows a warning.

## 2. A stamp from the caller

The office on the mainland wants to use the program too, but keeps its colours in a drawer and
not in a variable. Write `stamp_from`, which asks a function `lookup` for `SKERRY_STAMP` instead,
and gives `"blue"` when it answers `None`.

Then let `stamp` use `stamp_from`, with `env::get` as the `lookup`.

```text
stamp_from(fn(_) { Some("red") })  // "red"
stamp_from(fn(_) { None })         // "blue"
```

## 3. Not on the slip

Now Odile's own work. Write `undeclared`, which gets the slip and the things that lie on the
table, and gives the things that are not on the slip. They come in the order of the table, and
each one only once, however many there are.

```text
undeclared(["tea"], ["tea", "rum", "clock", "rum"])  // ["rum", "clock"]
```

## 4. Not in the parcel

Write `unused`, which gives the things on the slip that do not lie on the table, in the order of
the slip.

```text
unused(["tea", "wool"], ["tea", "rum"])  // ["wool"]
```

Then write `inspect`, which gives Odile's verdict. A thing that is not on the slip is worse than
one that is missing:

- `"seized: rum, clock"` when there are undeclared things,
- `"raised eyebrow: wool"` when there are none of those, but the slip has things that are not
  there,
- `"welcome to Little Skerry"` when slip and parcel agree.

This is what the compiler did to your own program in task 1.
