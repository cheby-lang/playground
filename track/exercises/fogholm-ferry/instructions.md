# Instructions

Three times a day the ferry _Patience_ crosses from the mainland to the island of Fogholm. Her
captain, Ingrid, runs her by a small book of rules: who may board, what a crossing costs, how
much the deck carries. Her nephew has started to write the rules in Cheby, but the program
believes everything it is told. Last week it sold a ticket for minus two cars, and paid the
driver for it.

Put the rules of the book into the contracts, so that a broken rule stops the program at the
place where it was broken.

## 1. The fare

A car costs 12 crowns and a passenger costs 3. Write `fare`, and let it ask two things of its
callers, in this order:

- `cars` is not negative, with the message `cars cannot be negative`,
- `passengers` is not negative, with the message `passengers cannot be negative`.

```text
fare(2, 5)    // 39
fare(-2, 5)   // panics: precondition failed: cars cannot be negative
```

## 2. Special offers

The harbour office sends special offers. An offer is a function that takes the full fare and
gives the crowns to take off, and the office makes mistakes. `price` works already: it takes
the offer off the fare. Add two promises about its result, in this order:

- it is not negative, with the message `the ferry never pays its passengers`,
- it is not more than the full fare, with the message `an offer never costs extra`.

```text
price(1, 0, fn(_) { 2 })    // 10
price(1, 0, fn(_) { 20 })   // panics: postcondition failed: the ferry never pays its passengers
```

## 3. The deck

A `Deck` has a length and the metres that are loaded, both in whole metres. No deck may ever
hold less than nothing or more than its length. Add an invariant to the type, with the message
`the deck is overloaded`.

Then write `free`, which gives the metres that are left.

## 4. Drive on board

Write `fits`, which says whether a car of some metres fits on what is left of the deck. A car
has a length, so nothing of 0 metres or less fits.

Then write `load`, which gives the deck with the car on it. Its callers must ask `fits` first:
make that its contract, with the message `the car does not fit`.

## 5. The queue

Cars wait on the quay in a queue. Write `load_all`, which goes through the queue in order. It
loads each car that fits, and leaves the others on the quay for the next crossing. It gives the
deck and the cars that stay behind, in the order of the queue. It never panics: a car that does
not fit is no bug, it is Tuesday.

```text
load_all(Deck { length: 10, loaded: 0 }, [4, 5, 3, 1])
// (Deck { length: 10, loaded: 10 }, [3])
```
