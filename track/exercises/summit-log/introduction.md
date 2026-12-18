# Recursion

Cheby has no `for` and no `while`. To do something again and again, a
function calls itself. This is **recursion**, and together with pattern
matching on lists it is all you need to walk through data of any size.

## A function that calls itself

Here is a countdown. To count down from `n`, say `n`, then count down
from `n - 1`. At zero, stop:

```cheby
import std::string

fn countdown(n: Int) -> String {
  case n {
    0 => "liftoff!"
    _ => {
      let rest = countdown(n - 1)
      "{n} {rest}"
    }
  }
}

test "a countdown" {
  assert countdown(3) == "3 2 1 liftoff!"
  assert string::length(countdown(0)) == 8
}
```

Every recursive function has the same two parts:

- a **base case** that answers without calling itself, here `0`;
- a **recursive case** that does a little work and calls itself on a
  smaller problem, here `n - 1`.

Each call gets closer to the base case, so the calls end. A function
whose problem never gets smaller calls itself forever.

## Taking lists apart

A list is either empty, or a first element followed by the rest of the
list. **List patterns** say exactly that:

- `[]` matches the empty list.
- `[first, ..rest]` matches a list with at least one element. `first` is
  the first element, and `rest` is a list of all the others.

```cheby
fn sum(numbers: List<Int>) -> Int {
  case numbers {
    [] => 0
    [first, ..rest] => first + sum(rest)
  }
}

test "a recursive sum" {
  assert sum([]) == 0
  assert sum([4, 5, 6]) == 15
}
```

Read it aloud: the sum of nothing is 0, and the sum of a list is its first
number plus the sum of the rest. The two arms cover every list, and the
compiler checks that they do.

List patterns can do more:

| Pattern           | Matches                                    |
| ----------------- | ------------------------------------------ |
| `[]`              | the empty list                             |
| `[x]`             | a list of exactly one element              |
| `[a, b]`          | a list of exactly two elements             |
| `[first, ..rest]` | one or more elements                       |
| `[a, b, ..rest]`  | two or more elements, naming the first two |
| `[.., last]`      | one or more elements, naming the last      |
| `[first, ..]`     | one or more elements, ignoring the rest    |

Looking at two elements at once is handy whenever neighbours matter:

```cheby
/// Whether every number is at least as big as the one before it.
fn is_sorted(numbers: List<Int>) -> Bool {
  case numbers {
    [a, b, ..rest] => a <= b && is_sorted([b, ..rest])
    _ => True
  }
}

test "neighbours" {
  assert is_sorted([1, 2, 2, 7])
  assert !is_sorted([1, 3, 2])
  assert is_sorted([])
}
```

`[b, ..rest]` in an expression builds a list: `b` in front of the
elements of `rest`. Taking a list apart and putting the rest back
together is cheap: no elements are copied.

## Building lists

The same brackets build a new list while walking an old one:

```cheby
fn doubled(numbers: List<Int>) -> List<Int> {
  case numbers {
    [] => []
    [first, ..rest] => [first * 2, ..doubled(rest)]
  }
}

fn evens(numbers: List<Int>) -> List<Int> {
  case numbers {
    [] => []
    [first, ..rest] when first % 2 == 0 => [first, ..evens(rest)]
    [_, ..rest] => evens(rest)
  }
}

test "building a list" {
  assert doubled([1, 2, 3]) == [2, 4, 6]
  assert evens([1, 2, 3, 4]) == [2, 4]
}
```

## Accumulators and tail calls

Look again at `sum`: after `sum(rest)` returns, there is still work to
do, the `first +`. So every call has to wait for the one after it, and
the computer keeps all of them in memory, on its **stack**, until the end
of the list. A list of a hundred thousand numbers needs a hundred thousand
waiting calls. In the browser, that is more than the stack holds, and the
program stops with the panic `stack overflow`.

The fix is to carry the answer so far along, in an extra parameter called
an **accumulator**:

```cheby
import std::list

fn sum_from(numbers: List<Int>, total: Int) -> Int {
  case numbers {
    [] => total
    [first, ..rest] => sum_from(rest, total + first)
  }
}

test "an accumulator" {
  assert sum_from([4, 5, 6], 0) == 15
  assert sum_from(list::range(0, 100_000), 0) == 4_999_950_000
}
```

Now the recursive call is the very last thing the function does: its
result _is_ the function's result. Such a call is a **tail call**, and
Cheby guarantees that a tail call does not grow the stack. The function
runs like a loop, for lists of any length.

Building a list with `[x, ..f(rest)]` gets the same guarantee when the
call to `f` is the last item, so `doubled` and `evens` above are safe on
long lists too. Arithmetic is different: in `first + sum(rest)` the
addition still waits for the call.

## Helper functions inside functions

An accumulator is a detail that callers should not have to know about.
Hide it in a **local function**, a `fn` declared inside another one.
Its parameter types may be left out, because Cheby infers them:

```cheby
fn largest(numbers: List<Int>) -> Int {
  fn step(rest, best) {
    case rest {
      [] => best
      [first, ..others] when first > best => step(others, first)
      [_, ..others] => step(others, best)
    }
  }
  step(numbers, 0)
}

test "a local helper" {
  assert largest([3, 9, 4]) == 9
  assert largest([]) == 0
}
```

A local function sees the parameters of the function around it, so it
needs only the values that change from one call to the next.

## Recursion on your own types

A type that holds itself, like the forecast chain of the last lesson, is
walked the same way: one arm for the end, one for a link.

```cheby
type Trail {
  Stop(String, Trail),
  End,
}

fn stops(trail: Trail, count: Int) -> Int {
  case trail {
    End => count
    Stop(_, rest) => stops(rest, count + 1)
  }
}

test "walking a chain" {
  assert stops(Stop("Bridge", Stop("Hut", End)), 0) == 2
}
```

## Recursion and the standard library

`std::list` already has functions for the common walks, such as
`list::length`, `list::fold` and `list::map`, and they are written with
the same recursion you have just seen. In everyday code, use them. Write
your own recursion when no library function fits, which happens more
often than you might think. The next lesson is about `std::list`.

## Summary

- A recursive function calls itself. It needs a base case and a
  recursive case that makes the problem smaller.
- List patterns take lists apart: `[]`, `[first, ..rest]`,
  `[a, b, ..rest]`, `[.., last]`.
- `[x, ..rest]` builds a list.
- A call whose result is the function's result is a tail call, and does
  not grow the stack. An accumulator turns a recursive call into a tail
  call.
- Without tail calls, a very long list overflows the stack.
- A local `fn` hides helper parameters such as accumulators.
