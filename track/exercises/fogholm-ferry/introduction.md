# Contracts

The lesson on panics drew a line between two kinds of failure: a failure from outside the
program is a value, and a bug is a panic. Often the bug is in a **call**. A function is asked to
share twelve cakes between no guests, and the function cannot do anything sensible with that.

You could check such a promise with an `assert` in the body. But then only somebody who reads
the body knows about it, and the panic points at the `assert` and not at the call that broke
the promise. A **contract** says it in the signature instead, where every caller sees it.

## `requires`: what the caller must give

A `requires` clause stands between the signature and the body, on a line of its own. It holds a
condition over the parameters:

```cheby
/// Splits `total` cakes fairly between `guests` guests.
pub fn slices_each(total: Int, guests: Int) -> Int
  requires total >= 0
  requires guests > 0 as "a party needs guests"
{
  total / guests
}

test "everyone gets the same" {
  assert slices_each(12, 4) == 3
}
```

The caller evaluates the condition before the call. When it is `False`, the program panics, and
the report names the place of the **call**, because that is where the bug is. `slices_each(-1, 4)`
reports the condition itself, and for a comparison both sides:

```text
precondition failed: total >= 0
  left: -1
 right: 0
```

With `as`, your message stands in place of the condition: `slices_each(12, 0)` reports
`precondition failed: a party needs guests`.

A function may have as many clauses as it needs. They are checked in the order you wrote them.
After a clause, the `{` of the body starts a line of its own.

## `ensures`: what the function promises

An `ensures` clause is about the result. It gives the result a name, then a condition over that
name and the parameters:

```cheby
import std::int

/// Moves `value` into the range from `low` to `high`.
pub fn clamp(value: Int, low: Int, high: Int) -> Int
  requires low <= high
  ensures clamped => low <= clamped && clamped <= high
{
  int::max(low, int::min(value, high))
}

test "a value outside the range moves to its edge" {
  assert clamp(5, 0, 10) == 5
  assert clamp(-3, 0, 10) == 0
}
```

It is checked when the function returns. When it fails, the bug is in the function, not in the
caller, and the panic says `postcondition failed`:

```cheby
/// The change for a coin of `coin` pennies, after `cost` says what the bun costs.
pub fn change(coin: Int, cost: fn() -> Int) -> Int
  ensures left => left >= 0 as "the till never owes money"
{
  coin - cost()
}

test "the till gives change" {
  assert change(50, fn() { 30 }) == 20
}
```

`change(50, fn() { 80 })` panics with `postcondition failed: the till never owes money`.

There is one exception. When the last thing that a function does is to call another function, as
`clamp` does with `int::max`, that function returns straight to the caller, and nobody is left to
check the clause. So `ensures` describes `clamp` for its readers, and is checked for `change`, whose
last step is a subtraction.

## `invariant`: what is true of every value

Some promises belong to a type. An **invariant** stands after the type's `}` and says what holds
for every value of it:

```cheby
/// A stretch of a road, from one milestone to another.
pub type Stretch {
  from: Int,
  to: Int,
}
  invariant stretch => stretch.from <= stretch.to as "a stretch does not run backwards"

/// The miles of a stretch, which are never negative.
pub fn miles(stretch: Stretch) -> Int {
  stretch.to - stretch.from
}

test "a stretch has a length" {
  let road = Stretch { from: 3, to: 10 }
  assert miles(road) == 7
  assert miles(Stretch { ..road, to: 4 }) == 1
}
```

The invariant is checked each time a value is built, also by an update such as
`Stretch { ..road, to: 4 }`. `Stretch { from: 3, to: 1 }` panics with
`invariant failed: a stretch does not run backwards`. Values never change in Cheby, so one check
is enough for the whole life of the value, and `miles` need not think about negative roads.

## A question to ask first

A contract is for bugs. When a call may be wrong for good reasons, give callers a way to find
out first. The usual shape is a function that answers `True` or `False`, which the contract uses
too:

```cheby
/// The seats of a small bus.
const seats: Int = 12

/// Whether `group` more people find a seat beside the `aboard` people who sit already.
pub fn has_room(aboard: Int, group: Int) -> Bool {
  aboard + group <= seats
}

/// The people on the bus once `group` has joined it.
pub fn board(aboard: Int, group: Int) -> Int
  requires has_room(aboard, group) as "the bus is full"
{
  aboard + group
}

/// Takes the group if there is room, and otherwise drives on.
pub fn stop(aboard: Int, group: Int) -> Int {
  case has_room(aboard, group) {
    True => board(aboard, group)
    False => aboard
  }
}

test "a full bus drives on" {
  assert stop(10, 2) == 12
  assert stop(10, 3) == 10
}
```

A condition may call functions like this one. It must only look, though: a condition that prints
or reads a file does not compile.

## Checked, and proved

Contracts are checked in every build, a release build included. They also show in the
documentation: look up `int::modulo`, whose contract says that the divisor is not 0.

On your own computer, `cheby verify` can go further and prove that a contract holds for every
possible call. It needs a theorem prover, so it is not part of this page.

## Summary

- `requires condition` says what a caller must give. It is checked before the call, and its
  failure points at the call.
- `ensures result => condition` says what the function gives back. It is checked when the
  function returns, unless its last step is a call to another function.
- `invariant value => condition`, after a type's `}`, holds for every value of the type.
- `as "…"` after a condition gives the message of the panic.
- A contract is for bugs. Offer a function that callers can ask first, and use it in the contract.
