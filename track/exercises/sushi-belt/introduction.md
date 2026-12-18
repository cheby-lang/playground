# Channels

Fibers share no variables, because nothing in Cheby can change. When one fiber
has something for another, it sends it through a **channel**: a queue with a
sending end and a receiving end. Values come out in the order they went in.

## Making a channel

`channel::new` makes a channel and gives you its two ends, a
`channel::Sender<T>` and a `channel::Receiver<T>`:

```cheby
import std::channel

test "first in, first out" {
  let (tx, rx) = channel::new::<String>(2)
  let assert Ok(Nil) = channel::send(tx, "tuna")
  let assert Ok(Nil) = channel::send(tx, "salmon")
  assert channel::receive(rx) == Ok("tuna")
  assert channel::receive(rx) == Ok("salmon")
}
```

The `::<String>` says what the channel carries. You can leave it out when the
rest of the code makes it clear. The names `tx` and `rx`, for transmit and
receive, are a common habit.

## Capacity

The number given to `channel::new` is the channel's **capacity**: how many
values it can hold that nobody has received yet.

- `channel::send(tx, value)` puts the value in and returns `Ok(Nil)` at once
  when there is room. When the channel is full, the sending fiber waits until
  a receiver makes room.
- `channel::receive(rx)` takes the oldest value and returns it in `Ok`. When
  the channel is empty, the receiving fiber waits until a value arrives.

A channel of capacity 0 holds nothing: a send waits until a receiver takes the
value straight from the sender's hand. That makes it a meeting point between
two fibers, and it is often what you want.

A fiber that waits lets the others run, so a channel is how fibers take turns.
Here one fiber sends, the body of the scope receives, and neither has to know
how fast the other one is:

```cheby
import std::channel
import std::fiber
import std::io
import std::list

fn main() {
  let outcome = {
    use scope <- fiber::scope()
    let (tx, rx) = channel::new::<Int>(0)
    let _ = fiber::spawn(scope, fn() {
      list::each([1, 2, 3], fn(n) { let assert Ok(Nil) = channel::send(tx, n * 100) })
    })
    let a = channel::receive(rx)
    let b = channel::receive(rx)
    let c = channel::receive(rx)
    [a, b, c]
  }
  io::println("{outcome:?}")
}
```

This prints `Ok([Ok(100), Ok(200), Ok(300)])`.

## Closing

There is no function that closes a channel. A channel closes by itself when
one of its ends is gone:

- When the last `Sender` is gone, nobody can send any more. The receivers still
  get every value that is waiting in the channel, and after that `receive`
  returns `Err(Nil)` at once instead of waiting.
- When the last `Receiver` is gone, nobody will ever take a value.
  `send` returns `Err(value)`, which gives the value back.

When is a `Sender` or a `Receiver` gone? Cheby drops a value right
**after its last use**. So a channel closes as soon as no code will touch one
of its ends again:

```cheby
import std::channel

test "the sender is gone after its last use" {
  let (tx, rx) = channel::new::<Int>(4)
  let assert Ok(Nil) = channel::send(tx, 7)
  // `tx` is not used again, so the channel is closed for senders now.
  assert channel::receive(rx) == Ok(7)
  assert channel::receive(rx) == Err(Nil)
}

test "a channel nobody receives from refuses values" {
  let (tx, _) = channel::new::<Int>(4)
  assert channel::send(tx, 7) == Err(7)
}
```

This is how a producer says "that was all": it returns, its `Sender` goes with
it, and the consumer sees `Err(Nil)`. The `Sender` goes because a fiber's
function, and everything it captured, is dropped when the fiber ends.

The other side of the rule is a trap: if any code that still runs holds a
`Sender`, the channel stays open, and a receiver that waits for the end waits
forever. When every fiber waits like that, Cheby stops the program with
`all fibers are blocked` and names the places where they wait.

## Reading until the end

Three functions receive until a channel is closed and empty:

- `channel::to_list(rx)` returns every value, in order.
- `channel::fold(rx, initial, f)` folds them, as `list::fold` does.
- `channel::try_fold` stops at the first `Err` that its function returns.

`channel::send_all(tx, xs)` sends the elements of a list in order.

```cheby
import std::channel
import std::fiber

fn total_of(numbers: List<Int>) -> Result<Int, fiber::Panic> {
  use scope <- fiber::scope()
  let (tx, rx) = channel::new(0)
  let _ = fiber::spawn(scope, fn() { channel::send_all(tx, numbers) })
  channel::fold(rx, 0, fn(sum, n) { sum + n })
}

test "a producer and a consumer" {
  assert total_of([1, 2, 3, 4]) == Ok(10)
  assert total_of([]) == Ok(0)
}
```

## Without waiting

Sometimes a fiber must not wait: it wants a value only if one is there now.
Two functions never wait:

- `channel::receive_now(rx)` returns `None` when `receive` would wait, and
  `Some` of what `receive` would return otherwise: `Some(Ok(value))`, or
  `Some(Err(Nil))` for a channel that is closed and empty.
- `channel::send_now(tx, value)` returns `Ok(Nil)` when it could send, and
  otherwise `Err(channel::Full(value))` or `Err(channel::Closed(value))`.

```cheby
import std::channel

test "nothing waits" {
  let (tx, rx) = channel::new::<String>(1)
  assert channel::receive_now(rx) == None
  assert channel::send_now(tx, "eel") == Ok(Nil)
  assert channel::send_now(tx, "roe") == Err(channel::Full("roe"))
  assert channel::receive_now(rx) == Some(Ok("eel"))
}
```

## Summary

- `channel::new::<T>(capacity)` gives a `(Sender, Receiver)` pair; capacity 0
  hands each value straight from sender to receiver.
- `send` waits while the channel is full and returns `Err(value)` when nobody
  can receive. `receive` waits while it is empty and returns `Err(Nil)` once
  it is closed and empty.
- A channel closes when every `Sender` or every `Receiver` is gone, and each
  is gone right after its last use.
- `to_list`, `fold`, `try_fold` and `send_all` work with a whole stream of
  values.
- `send_now` and `receive_now` never wait.
