# Streams

Some data is not there yet when your program starts: lines that someone types,
the bytes of a download, messages from another fiber. It arrives piece by
piece, and nobody knows how much will come. A lazy sequence suits such a
**stream** well, because it asks for an element only when you need it.

## Elements from a state

`seq::unfold(initial, f)` makes a sequence from a state. It calls `f` with the
state whenever it needs an element:

- `Some((element, next_state))` gives one element and the state for the next
  call.
- `None` ends the sequence.

```cheby
import std::seq

/// The digits of `n`, the last one first.
fn digits(n: Int) -> seq::Seq<Int> {
  seq::unfold(n, fn(left) {
    case left {
      0 => None
      _ => Some((left % 10, left / 10))
    }
  })
}

test "digits from the back" {
  assert seq::to_list(digits(1_204)) == [4, 0, 2, 1]
}
```

Here the state is the part of the number that is left.

## Taking one step

`seq::next` does the opposite: it takes a sequence apart. It returns the first
element and the rest of the sequence, or `None` when there is nothing left:

```cheby
import std::seq

test "one step at a time" {
  let assert Some((first, rest)) = seq::next(seq::range(5, 8))
  assert first == 5
  assert seq::to_list(rest) == [6, 7]
  let assert None = seq::next(seq::range(5, 5))
}
```

Together, `seq::unfold` and `seq::next` can build a new sequence out of another
one, with the other sequence as the state.

## Reading

A function that reads returns a `Result`, since a read can fail, and inside it
an `Option`, since the data can end. `io::read_line` has this shape, and so do
the functions that read files:

- `Ok(Some(line))` is a line,
- `Ok(None)` is the end,
- `Err(reason)` is a failure.

`seq::from_reads(read)` makes a sequence from such a function. It calls `read`
once for each element. Its elements are `Result`s: `Ok(line)` for each line and,
when a read fails, one last `Err(reason)`. After an `Err` the sequence ends.

In this example a channel plays the part of the file:

```cheby
import std::channel
import std::seq

test "reading until the end" {
  let (tx, rx) = channel::new::<String>(2)
  let assert Ok(Nil) = channel::send_all(tx, ["one", "two"])
  let read = fn() {
    case channel::receive(rx) {
      Ok(line) => Ok(Some(line))
      Err(Nil) => Ok::<Option<String>, String>(None)
    }
  }
  assert seq::to_list(seq::from_reads(read)) == [Ok("one"), Ok("two")]
}
```

## Stopping at an error

`seq::try_fold` folds until its function returns an `Err`, and then returns that
`Err`. With `result::try`, which goes on only with an `Ok`, it adds up a stream
and stops at the first failed read:

```cheby
import std::result
import std::seq

fn letters(lines: seq::Seq<Result<List<String>, String>>) -> Result<Int, String> {
  use count, line <- seq::try_fold(lines, 0)
  use words <- result::try(line)
  case words {
    [] => Err("an empty line")
    _ => Ok(count + 1)
  }
}

test "a failed read ends the fold" {
  assert letters(seq::from_list([Ok(["a"]), Ok(["b", "c"])])) == Ok(2)
  assert letters(seq::from_list([Ok(["a"]), Err("unplugged")])) == Err("unplugged")
}
```

## Sequences that remember

You know that a sequence is a recipe: when you use it again, its functions run
again. A read is different. Once a line has been read, it is gone from the
file, so running the recipe again would give the lines _after_ it.

That is why a sequence from `seq::from_reads` **remembers** each element it has
read. You can use it twice, and the second time gives the same elements without
reading again.

`seq::remember(s)` does the same for any other sequence. Use it when the
elements are slow to compute, or when computing them has an effect that must
happen once:

```cheby
import std::io
import std::seq

fn main() {
  let slow = seq::range(1, 4)
    |> seq::map(_, fn(n) {
      io::println("working on {n}")
      n * 100
    })
    |> seq::remember
  let sum = seq::fold(slow, 0, fn(total, n) { total + n })
  let all = seq::to_list(slow)
  io::println("{sum} {all:?}")
}
```

This prints:

```text
working on 1
working on 2
working on 3
600 [100, 200, 300]
```

Without `seq::remember` each number would be worked on twice. Unlike
`seq::to_list`, it works for a sequence without end, because it still computes
only what somebody asks for.

Two fibers can share a sequence that remembers. When both need the same
element, one computes it and the other waits for it.

## Summary

- `seq::unfold(initial, f)` makes elements from a state until `f` returns
  `None`, and `seq::next` takes one element off a sequence.
- `seq::from_reads(read)` turns a function that reads into a sequence of
  `Result`s, which ends after the first `Err`.
- `seq::try_fold` with `result::try` stops at the first `Err`.
- Sequences from `seq::from_reads` remember what they have read, and
  `seq::remember` makes any sequence do so.
