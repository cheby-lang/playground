# Fibers

A program often has several things to do that do not depend on each other:
fetch three pages, resize ten pictures, ask four servers. Doing them one after
another wastes time, because each one spends most of its life waiting. Cheby
runs such work in **fibers**.

A fiber is a small thread of execution that the runtime manages. Starting one
costs about as much as a function call, so a program can have thousands. There
is no `async` and no `await` in Cheby: any function may wait, for example for a
channel or a timer, and its type does not change. While one fiber waits, the
others run.

## A scope and its fibers

Every fiber belongs to a **scope**. You open one with `fiber::scope`, and you
start a fiber in it with `fiber::spawn`:

```cheby
import std::fiber
import std::io

fn main() {
  let outcome = {
    use scope <- fiber::scope()
    let left = fiber::spawn(scope, fn() { 6 * 7 })
    let right = fiber::spawn(scope, fn() { 10 + 1 })
    fiber::join(left) + fiber::join(right)
  }
  io::println("{outcome:?}")
}
```

This prints `Ok(53)`. Step by step:

- `use scope <- fiber::scope()` opens a scope. The rest of the block is its
  **body**, and `scope` is the handle that you spawn into. The body runs on the
  fiber that opened the scope; it is not a new fiber.
- `fiber::spawn(scope, f)` starts a new fiber that calls `f`, and returns at
  once with a `fiber::Fiber<Int>`, a handle to the fiber that is still running.
- `fiber::join(left)` waits until that fiber has finished and gives its value.
  You may join a fiber as many times as you like: each join gives the same
  value.

A function that takes no arguments, `fn() { 6 * 7 }`, is how you hand work to a
fiber. It may use the names around it, as any anonymous function can.

## The scope waits

The most important rule of a scope: **it never returns while one of its fibers
still runs**. When its body has finished, the scope waits for every fiber
spawned into it, even the ones you never joined. Then it returns `Ok` with the
value of the body.

So no fiber outlives the code that started it. This is called _structured
concurrency_, and it means you never have to clean up after a forgotten fiber.

```cheby
import std::fiber
import std::io

fn main() {
  let outcome = {
    use scope <- fiber::scope()
    let _ = fiber::spawn(scope, fn() { io::println("a fiber nobody joins") })
    "the body is done"
  }
  // The fiber has printed before this line runs.
  io::println("{outcome:?}")
}
```

## Many fibers

To run a fiber for each item of a list, spawn them with `list::map`. Start
them all first and join them afterwards:

```cheby
import std::fiber
import std::list

fn squares(numbers: List<Int>) -> Result<List<Int>, fiber::Panic> {
  use scope <- fiber::scope()
  let started = list::map(numbers, fn(n) { fiber::spawn(scope, fn() { n * n }) })
  list::map(started, fiber::join)
}

test "squares in fibers" {
  assert squares([1, 2, 3]) == Ok([1, 4, 9])
}
```

The order of the two steps matters. If you joined each fiber right after
spawning it, the second fiber would start only once the first had finished,
and the work would run one piece at a time again. The results still come out
in the order of the list, because you join the fibers in that order, whichever
fiber finishes first.

## When a fiber panics

A fiber may panic, through `panic as`, a failed `assert` or an integer
overflow. Then the whole scope fails: every other fiber of the scope is
cancelled, the body too, and once they have all stopped, the scope returns
`Err` with a `fiber::Panic`. The panic goes no further than the scope, and
`fiber::message` reads what it said:

```cheby
import std::fiber
import std::io

fn main() {
  let outcome = {
    use scope <- fiber::scope()
    let fine = fiber::spawn(scope, fn() { 1 })
    let broken = fiber::spawn(scope, fn() { panic as "out of coffee" })
    fiber::join(fine) + fiber::join(broken)
  }
  case outcome {
    Ok(sum) => io::println("the sum is {sum}")
    Err(failure) => {
      let message = fiber::message(failure)
      io::println("the scope failed: {message}")
    }
  }
}
```

This prints `the scope failed: out of coffee`. So a scope is also the place
where you decide what a failure means: retry, report it, or give up.

## A crew of limited size

Sometimes you want fibers, but not too many at once: a server that accepts at
most five connections, or a kitchen with three cooks. `fiber::map` calls a
function on every element of a list, on at most `limit` fibers at a time, and
gives the results in the order of the list:

```cheby
import std::fiber
import std::list

test "at most two at a time" {
  let doubled = fiber::map([1, 2, 3, 4, 5], 2, fn(n) { n * 2 })
  assert doubled == [2, 4, 6, 8, 10]
  assert doubled == list::map([1, 2, 3, 4, 5], fn(n) { n * 2 })
}
```

It opens a scope of its own and returns a plain list, not a `Result`. If one
of the calls panics, `fiber::map` panics too, with the same message.

## Stopping fibers

`fiber::cancel(scope)` cancels every fiber spawned into the scope so far. A
cancelled fiber stops at its next waiting point, such as a sleep or a channel,
and unwinds. The body itself is not cancelled, so the scope returns `Ok` as
usual:

```cheby
import std::duration
import std::fiber
import std::time

fn tick(n: Int) -> Int {
  time::sleep(duration::milliseconds(1))
  tick(n + 1)
}

test "a fiber that never ends can be cancelled" {
  let outcome = {
    use scope <- fiber::scope()
    let _ = fiber::spawn(scope, fn() { tick(0) })
    fiber::cancel(scope)
    "stopped"
  }
  assert outcome == Ok("stopped")
}
```

Without `fiber::cancel`, this scope would wait for `tick` forever.

## Outside every scope

`fiber::spawn_detached(f)` starts a fiber that belongs to no scope. Nobody
waits for it and nobody can join it; it ends when its function returns or when
the program ends. It is the escape hatch for background work, and you will
rarely need it. Prefer a scope.

## Fibers in the browser

On a computer, fibers run in parallel on all its cores. In the browser, and
anywhere JavaScript runs, they take turns on one thread: a fiber runs until it
waits, and then another one runs. Your programs behave the same way on both,
as long as they do not depend on which fiber happens to run first. On one
thread, a fiber that computes for a long time without waiting holds the others
up. `fiber::yield_now()` lets them run for a moment.

## Summary

- `use scope <- fiber::scope()` opens a scope, and its body runs on the calling
  fiber.
- `fiber::spawn(scope, fn() { … })` starts a fiber and returns a
  `fiber::Fiber<T>` at once; `fiber::join` waits for its value.
- A scope returns only when all its fibers have ended: `Ok` with the body's
  value, or `Err(fiber::Panic)` when any of them panicked, after cancelling the
  rest. `fiber::message` reads the panic's message.
- Spawn every fiber before you join any, or the work runs one piece at a time.
- `fiber::map(xs, limit, f)` runs `f` on at most `limit` fibers at once.
- `fiber::cancel(scope)` stops the fibers of a scope; `fiber::spawn_detached`
  starts one outside every scope.
