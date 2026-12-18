# State machines

Values in Cheby never change. A list you build stays that list, and a
function that "adds" to it returns a new one. Some things in a program do
change, though: a queue that fibers share, a counter at two doors, a
cloakroom that guests visit one after another. This lesson shows how such a
thing keeps its state, and how a property test checks it against a **model**,
a plain value that says what the thing should do.

## State that changes

Data cannot change, but a channel can hold a different value at different
times. A thing with state keeps it in a channel of one slot: each operation
takes the value out, works on it, and puts the new value back.

```cheby
//! A visitor counter at the door of a museum, shared by both doors.

import std::channel

/// The counter: its count waits in a channel of one slot.
type Counter {
  sender: channel::Sender<Int>,
  receiver: channel::Receiver<Int>,
}

fn start() -> Counter {
  let (sender, receiver) = channel::new::<Int>(1)
  let _ = channel::send(sender, 0)
  Counter { sender, receiver }
}

/// Counts one visitor in, and gives the count so far.
fn visit(counter: Counter) -> Int {
  let assert Ok(count) = channel::receive(counter.receiver)
  let _ = channel::send(counter.sender, count + 1)
  count + 1
}

test "both doors share one count" {
  let counter = start()
  let front_door = counter
  let back_door = counter
  assert visit(front_door) == 1
  assert visit(back_door) == 2
  assert visit(front_door) == 3
}
```

`front_door` and `back_door` are the same counter, because they share one
channel. That is what makes it a thing with an identity, rather than a value.

While one operation holds the value, any other has to wait for it in
`channel::receive`, so two operations never work on the same count.

Notice the `let _ =` on the send that puts the value back. When an operation
is the last use of the counter, the counter is dropped during that operation,
with the channel's receiver. Nobody could ever take the value again, so the
send fails and hands it back. `let _ =` throws that result away, and nothing
is lost.

## Why example tests are not enough

A test of one sequence, such as the one above, checks that sequence. The bugs
of a thing with state hide in sequences you did not try: the ticket that is
handed out twice after a refund, the slot that is lost when the queue is full
and then emptied. There are far too many sequences to write by hand.

So draw them. Describe what the thing should do as a model, run a random
sequence of commands on both the thing and the model, and compare every reply.

## A model as a machine

`std::property` has a type for this:

```text
pub exposed type Machine<M, C, R> {
  start: M,
  command: fn(M) -> gen::Generator<C>,
  expect: fn(M, C) -> (M, R),
}
```

- `M` is the model's state, a plain value. `start` is its first state.
- `C` is a command, and `command` gives a generator of the commands that may
  come next in a state.
- `R` is a command's reply, and `expect` says what the model expects of a
  command: its next state and the reply.

`property::run_sequential(machine, perform)` draws commands one after another
from the model's current state. It runs each on the real thing with
`perform`, and on the model with `expect`, and fails at the first reply that
differs. Here is a jukebox that queues up to three songs, kept in a channel of
three slots, with a list of the songs waiting as its model:

```cheby
//! A jukebox that queues up to three songs, checked against a model of a list.

import std::channel
import std::gen
import std::list
import std::property

/// What a guest asks of the jukebox: queue a song, or play the next one.
type Command {
  Queue(String),
  Play,
}

/// What the jukebox answers.
type Reply {
  Queued(Bool),
  Playing(Option<String>),
}

/// The model: the songs waiting, oldest first.
fn jukebox() -> property::Machine<List<String>, Command, Reply> {
  property::Machine {
    start: [],
    command: fn(_) {
      let songs = gen::map(gen::element("Volare", ["Mambo", "Twist"]), Queue)
      gen::one_of(songs, [gen::constant(Play)])
    },
    expect: fn(waiting, command) {
      case command, waiting {
        Queue(song), _ when list::length(waiting) < 3 => (
          list::append(waiting, [song]),
          Queued(True),
        )
        Queue(_), _ => (waiting, Queued(False))
        Play, [next, ..rest] => (rest, Playing(Some(next)))
        Play, [] => ([], Playing(None))
      }
    },
  }
}

/// Runs `command` on the real jukebox: a channel of three slots.
fn perform(
  slots: channel::Sender<String>,
  queue: channel::Receiver<String>,
  command: Command,
) -> Reply {
  case command {
    Queue(song) => Queued(channel::send_now(slots, song) == Ok(Nil))
    Play => case channel::receive_now(queue) {
      Some(Ok(song)) => Playing(Some(song))
      _ => Playing(None)
    }
  }
}

test "the jukebox plays songs in the order they were queued" {
  use <- property::check()
  let (slots, queue) = channel::new::<String>(3)
  property::run_sequential(jukebox(), fn(command) { perform(slots, queue, command) })
}
```

The model is a list of songs and four `case` arms, far simpler than the thing
it describes. That is what makes it easy to trust.

Make the real thing inside the case, after `property::check`, as the test
above does. Each case then starts from a fresh jukebox, and a handle made
outside a case panics when a case uses it.

## When the machine finds a bug

Say the jukebox had only two slots. The machine finds a sequence that shows
the bug, and shrinks that sequence: it removes commands, and simplifies the
ones that are left, as long as the case still fails.

```text
---- jukebox "the jukebox plays songs in the order they were queued" ----
property failed after 3 cases, shrunk in 48 runs
  command 1 at src/main.cheby:60:3: Queue("Volare")
  command 2 at src/main.cheby:60:3: Queue("Volare")
  command 3 at src/main.cheby:60:3: Queue("Volare")
panicked at src/main.cheby:60:3:
command 3 gave a result that the model does not expect
  result: Queued(False)
expected: Queued(True)
seed: 0  replay: AQALmcD4vayt8ATN86PS7qv6BwEAAAEAAAEAAAA
```

Three songs, and the third does not fit. The report reads like a story of
what happened.

## Commands that fit the state

`command` gets the model's state, so it can draw commands that make sense
there. A cloakroom model can draw a ticket that really holds a coat most of the
time, and now and then a ticket that holds none. Without the state, a random
ticket would almost never be a real one, and the interesting sequences would
almost never be drawn.

Draw some commands that should fail, too, such as a ticket already collected or
one more song than fits. The edges of a thing with state are its most
interesting places.

## A value needs no machine

A machine is for a thing with an identity, which you can only reach through its
operations. To check a plain value, such as a collection type of your own,
against a model, you do not need a machine: draw a list of operations with
`gen::list` and fold it over both the value and the model.

`property::run_parallel(machine, 2, perform)` goes one step further than
`run_sequential`: it runs commands from several fibers at once, and fails
when no order of the commands explains the replies. That checks a thing that
fibers share.

## Summary

- A thing with state keeps it in a channel: each operation takes the value
  out, works on it and puts the new one back.
- A model is a plain value with a pure `expect` function from a state and a
  command to the next state and the reply.
- `property::Machine` holds the model's `start`, its `command` generator and
  its `expect`. `property::run_sequential(machine, perform)` runs drawn
  commands on the thing and on the model and compares their replies.
- Make the thing inside the case, and draw commands that fit the model's
  state, including some that should fail.
- A failing sequence is shrunk to a short story of commands.
