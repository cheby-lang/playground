# Lazy sequences

A list holds all its elements. When you call `list::map`, it goes through the
whole list and builds a new one before the next step of the pipeline starts.
Often that is what you want. But what if you need only the first match out of
a billion numbers, or a series that has no end?

A **lazy sequence** computes an element only when something asks for it. Its
type is `seq::Seq<T>`, from the module `std::seq`.

## In and out

`seq::from_list` turns a list into a sequence, and `seq::to_list` turns a
sequence into a list. The functions between them have the names you know from
`std::list`:

```cheby
import std::seq

test "a sequence between two lists" {
  let doubled = seq::from_list([1, 2, 3, 4])
    |> seq::filter(_, fn(n) { n % 2 == 0 })
    |> seq::map(_, fn(n) { n * 2 })
    |> seq::to_list
  assert doubled == [4, 8]
}
```

`seq::filter` and `seq::map` compute nothing here. Each one returns a new
sequence that knows what to do later. The work starts at `seq::to_list`, which
asks for every element. `seq::fold`, `seq::each`, `seq::find`, `seq::any` and
`seq::all` start the work too.

## One element at a time

Each element goes through all the steps before the next one starts. You can
see that when the steps print:

```cheby
import std::io
import std::seq

fn main() {
  let first = seq::range(1, 100)
    |> seq::map(_, fn(n) {
      io::println("square {n}")
      n * n
    })
    |> seq::find(_, fn(n) { n > 5 })
  io::println("{first:?}")
}
```

This prints:

```text
square 1
square 2
square 3
Some(9)
```

`seq::find` had its answer after three numbers, so nobody computed the other
96 squares. `list::map` would have printed 99 lines first.

## Without end

Because nothing is computed before it is needed, a sequence may go on forever:

- `seq::iterate(first, f)` is `first`, then `f(first)`, then `f` of that, and
  so on.
- `seq::cycle(s)` repeats the elements of `s` again and again.

Something must stop them. `seq::take(s, n)` keeps the first `n` elements, and
`seq::take_while(s, keep)` keeps the elements before the first one for which
`keep` returns `False`:

```cheby
import std::seq

test "sequences without end" {
  let powers = seq::iterate(1, fn(n) { n * 2 })
  assert powers
    |> seq::take(_, 5)
    |> seq::to_list == [1, 2, 4, 8, 16]
  assert powers
    |> seq::take_while(_, fn(n) { n < 10 })
    |> seq::to_list == [1, 2, 4, 8]

  let beat = seq::cycle(seq::from_list(["tick", "tock"]))
  assert beat
    |> seq::take(_, 3)
    |> seq::to_list == ["tick", "tock", "tick"]
}
```

Take care with the functions that need every element. `seq::to_list(powers)`
never returns, and neither does `seq::fold` over `powers`.

## Positions, pairs and running totals

- `seq::enumerate(s)` gives each element with its position, counting from 0.
- `seq::zip(s, other)` pairs the elements of two sequences, and ends when one
  of them ends.
- `seq::scan(s, initial, f)` works like `seq::fold`, but gives the result after
  each element instead of only the last one.

```cheby
import std::seq

test "positions, pairs and totals" {
  let letters = seq::from_list(["a", "b", "c"])
  assert seq::to_list(seq::enumerate(letters)) == [(0, "a"), (1, "b"), (2, "c")]

  let tens = seq::iterate(10, fn(n) { n + 10 })
  assert seq::to_list(seq::zip(letters, tens)) == [("a", 10), ("b", 20), ("c", 30)]

  let totals = seq::scan(seq::range(1, 5), 0, fn(sum, n) { sum + n })
  assert seq::to_list(totals) == [1, 3, 6, 10]
}
```

## A recipe, not a box

A list is a box of elements. A sequence is a **recipe** for them: each time you
use it, its functions run again. That costs nothing extra when you use it
once. When you need the elements several times and they are slow to compute,
call `seq::to_list` and keep the list.

For the same reason you cannot compare two sequences with `==`, which panics.
Compare their lists.

## Which one to use

Use a list for most things: it is simple, you can sort it, compare it and match
on it. Use a sequence when

- you may stop early,
- the series has no end, or
- you would build a long list only to throw it away, as in
  `list::range(0, 1_000_000)` before a fold.

## Summary

- A `seq::Seq<T>` computes its elements when something asks for them, one at a
  time.
- `seq::from_list`, `seq::range`, `seq::iterate` and `seq::cycle` make
  sequences; the last two have no end.
- `seq::map`, `seq::filter`, `seq::take`, `seq::take_while`, `seq::enumerate`,
  `seq::zip` and `seq::scan` return new sequences and compute nothing yet.
- `seq::to_list`, `seq::fold` and `seq::find` do the work, and `seq::find` stops
  at the first match.
- Using a sequence again runs its functions again.
