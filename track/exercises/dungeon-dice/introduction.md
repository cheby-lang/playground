# Randomness

Games, simulations and tests all need random numbers. But a random number is
awkward in a test, because the test cannot know what to expect, and awkward in
a bug report, because the bug may never happen again. `std::random` solves both
with **seeds**: a seed fixes the whole sequence of numbers, so the same seed
gives the same numbers on every run, on every computer, in the browser too.

## A generator

A `random::Generator` is a value that holds the state of a sequence of random
numbers. `random::from_seed(seed)` makes one from any `Int`. Since nothing in
Cheby can change, drawing a number does not change the generator: it returns
the number **and the next generator**, as a pair.

```cheby
import std::random

test "a seed fixes the numbers" {
  let first = random::from_seed(42)
  let (a, second) = random::next_int_between(first, 1, 6)
  let (b, _) = random::next_int_between(second, 1, 6)
  // Drawing from the same generator again gives the same number.
  let (again, _) = random::next_int_between(first, 1, 6)
  assert a == again
  assert a >= 1 && a <= 6 && b >= 1 && b <= 6
}
```

`next_int_between(generator, low, high)` includes both ends, and every number
in between is equally likely.

The pattern is always the same: draw, take the next generator, draw from that
one. Using the same generator twice gives the same number twice, which is
almost never what you want. When you need many numbers, thread the generator
through a recursion or a fold:

```cheby
import std::random

/// Draws `count` numbers from 1 to 100.
fn draws(generator: random::Generator, count: Int) -> (List<Int>, random::Generator) {
  case count {
    0 => ([], generator)
    _ => {
      let (n, next) = random::next_int_between(generator, 1, 100)
      let (rest, last) = draws(next, count - 1)
      ([n, ..rest], last)
    }
  }
}

test "the same seed, the same numbers" {
  let (once, _) = draws(random::from_seed(7), 5)
  let (twice, _) = draws(random::from_seed(7), 5)
  assert once == twice
}
```

## More than integers

| Function                   | Draws                                        |
| -------------------------- | -------------------------------------------- |
| `random::next_int_between` | an `Int` from `low` to `high`, both included |
| `random::next_fraction`    | a `Float` of at least `0.0` and below `1.0`  |
| `random::next_bool`        | `True` or `False`                            |
| `random::choose`           | an element of a list, in an `Option`         |
| `random::shuffle`          | a list in a random order                     |

Each of them returns the next generator as the second element of a pair.

```cheby
import std::list
import std::random

test "choosing and shuffling" {
  let start = random::from_seed(2026)
  let (pick, next) = random::choose(start, ["sword", "shield", "lute"])
  let (shuffled, _) = random::shuffle(next, [1, 2, 3, 4])
  assert pick != None
  assert list::sort(shuffled) == [1, 2, 3, 4]
  let (nothing, _) = random::choose::<String>(start, [])
  assert nothing == None
}
```

## A stream in the context

Threading a generator through every function is exact but heavy. The other
way is a **stream**: `random::with_generator(generator, body)` calls `body` with
a seeded stream in its context. While it runs, the functions without a
generator argument, `random::int_between` and `random::fraction`, draw from
that stream and move it on by themselves:

```cheby
import std::random

fn three_coins() -> List<Int> {
  [random::int_between(0, 1), random::int_between(0, 1), random::int_between(0, 1)]
}

test "a seeded stream" {
  let once = random::with_generator(random::from_seed(5), three_coins)
  let twice = random::with_generator(random::from_seed(5), three_coins)
  assert once == twice
}
```

Outside `with_generator`, `random::int_between` draws from the computer's own
source of randomness, which is different on every run. That is what a real
game wants, and what a test must avoid.

## Randomness and fibers

A fiber spawned inside `with_generator` gets a stream of its own, derived from
the stream of its spawner when it is spawned. So the numbers a fiber draws do
not depend on which fiber happens to run first: a seeded program that uses
fibers still behaves the same on every run. For generators that you pass
around by hand, `random::split(generator)` makes a new, independent generator
and returns it with the next one.

## Summary

- `random::from_seed(seed)` makes a `Generator`; the same seed gives the same
  numbers everywhere.
- `next_int_between`, `next_fraction`, `next_bool`, `choose` and `shuffle`
  return a value and the next generator. Always draw from the next one.
- `random::with_generator(generator, body)` gives `body` a seeded stream, which
  `random::int_between` and `random::fraction` draw from.
- Fibers spawned in a seeded stream get streams of their own, so the results do
  not depend on scheduling.
- Without a seed, `int_between` and `fraction` use the computer's randomness:
  fine for a game, never for a test.
