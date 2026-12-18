# Selecting

`channel::receive` waits on one channel. Often a fiber has several things to
wait for: requests from two kinds of client, a result or a cancel signal, a
message or a deadline. Waiting on the first channel would miss whatever comes
on the second. A **selector** waits on all of them at once and takes whatever
is ready first.

## A selector and its arms

A selector is a value of type `selector::Selector<E>`. You start with an empty
one and add an **arm** for each channel you want to wait on. Each arm comes
with a function that turns what it received into an `E`, so that every arm
gives the same type:

```cheby
import std::channel
import std::selector

type Heard {
  Word(String),
  Number(Int),
  Gone,
}

fn word_arm(heard: Result<String, Nil>) -> Heard {
  case heard {
    Ok(text) => Word(text)
    Err(Nil) => Gone
  }
}

fn number_arm(heard: Result<Int, Nil>) -> Heard {
  case heard {
    Ok(n) => Number(n)
    Err(Nil) => Gone
  }
}

test "whichever is ready" {
  let (words_tx, words) = channel::new::<String>(1)
  let (numbers_tx, numbers) = channel::new::<Int>(1)
  let assert Ok(Nil) = channel::send(numbers_tx, 42)
  let heard = selector::new()
    |> selector::receive(_, words, word_arm)
    |> selector::receive(_, numbers, number_arm)
    |> selector::select
  assert heard == Number(42)
  // These lines use both ends of the word channel, so it stays open, and
  // empty, while `select` looks at it.
  let assert Ok(Nil) = channel::send(words_tx, "late")
  assert channel::receive(words) == Ok("late")
}
```

- `selector::new()` makes a selector with no arms.
- `selector::receive(selector, rx, map)` returns the selector with one more arm.
  The arm receives from `rx` and passes `map` what `channel::receive` would
  return: `Ok(value)`, or `Err(Nil)` once the channel is closed and empty.
- `selector::select(selector)` waits until at least one arm is ready, receives
  exactly one value from exactly one of them, and returns what that arm's
  function made of it.

A pipeline is a natural way to build a selector, since each step returns the
selector with one more arm. The selector itself never changes: you can keep it
in a name and select on it again and again.

## When several arms are ready

If more than one arm is ready when `select` looks, it picks one of them **at
random**. That is on purpose: a fixed order would let a busy channel starve the
others. So a program must not rely on the order between arms. It can rely on
the order within one channel, which is always first in, first out.

## Closed channels are always ready

A closed, empty channel never makes `receive` wait: it returns `Err(Nil)` at
once. The same goes for its arm in a selector, which is ready every time. If
you select in a loop and keep a closed channel's arm, every other round picks
it again, and the loop spins forever doing nothing. When an arm reports that
its channel has closed, build the next selector without it.

## A timer arm

`selector::after(selector, wait, map)` adds an arm that is ready once `wait`
has passed since `select` began to wait. With it, waiting has a limit:

```cheby
import std::channel
import std::duration
import std::result
import std::selector

fn next_or_give_up(rx: channel::Receiver<Int>) -> Option<Int> {
  selector::new()
  |> selector::receive(_, rx, result::to_option)
  |> selector::after(_, duration::milliseconds(5), fn() { None })
  |> selector::select
}

test "a timer arm ends the wait" {
  let (tx, rx) = channel::new::<Int>(1)
  assert next_or_give_up(rx) == None
  let assert Ok(Nil) = channel::send(tx, 3)
  assert next_or_give_up(rx) == Some(3)
}
```

`std::duration` makes spans of time: `duration::milliseconds(5)`,
`duration::seconds(2)`. The lesson on time says more about them.

## Without waiting

`selector::select_now(selector)` does not wait at all. It returns `Some` of an
arm's result when an arm is ready, and `None` when none is. A timer arm is
never ready for `select_now` unless its wait is zero or less.

## Many channels

The arms of a selector do not have to be written out one by one. When the
channels come in a list, fold the list into a selector:

```cheby
import std::channel
import std::list
import std::result
import std::selector

fn any_of(inboxes: List<channel::Receiver<String>>) -> selector::Selector<Option<String>> {
  list::fold(inboxes, selector::new(), fn(board, inbox) {
    selector::receive(board, inbox, result::to_option)
  })
}

test "one selector for a list of channels" {
  let (a_tx, a) = channel::new::<String>(1)
  let (b_tx, b) = channel::new::<String>(1)
  let assert Ok(Nil) = channel::send(b_tx, "hi from b")
  assert selector::select_now(any_of([a, b])) == Some(Some("hi from b"))
  assert selector::select_now(any_of([a])) == None
  let assert Ok(Nil) = channel::send(a_tx, "a was open all along")
  assert channel::receive(a) == Ok("a was open all along")
}
```

## Summary

- `selector::new()`, then `selector::receive(_, rx, map)` for each channel and
  `selector::after(_, wait, map)` for a limit, build a `Selector<E>`.
- `selector::select` waits until an arm is ready and returns its mapped result;
  `selector::select_now` returns `None` instead of waiting.
- Among several ready arms, the choice is random. The order within one channel
  is kept.
- A closed channel's arm is always ready, so drop it from the selector once it
  reports `Err(Nil)`.
- Fold a list of channels into one selector.
