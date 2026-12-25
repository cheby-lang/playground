# Hints

## General

- Each clause stands on a line of its own, between the signature and the `{` of the body, and the
  `{` then starts a line too.
- The message of a clause comes after the condition: `requires cars >= 0 as "…"`.

## Task 1

- Write one `requires` for each promise. The first one that is broken gives the message.

## Task 2

- An `ensures` clause names the result first: `ensures paid => paid >= 0 as "…"`.
- A condition may use the parameters and call other functions, such as `fare`.

## Task 3

- The invariant stands on the line after the type's `}`: `invariant deck => … as "…"`.
- Join the two conditions with `&&`.

## Task 4

- `free` from task 3 helps to answer `fits`.
- `Deck { ..deck, loaded: … }` gives a copy of the deck with another load.
- The condition of a `requires` can be a call: `requires fits(deck, metres) as "…"`.

## Task 5

- `cheby doc list::fold` goes through the queue with a state. Here the state is a pair: the deck
  so far and the cars left behind.
- `cheby doc list::push` adds a car at the end of a list.
