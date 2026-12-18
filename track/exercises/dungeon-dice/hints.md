# Hints

## Task 1

- `random::next_int_between(generator, 1, sides)` returns the pair you need.

## Task 2

- Recursion: roll once with `roll`, then roll the remaining `count - 1` dice
  with the generator that the first roll returned.
- Take a pair apart with `let (rolls, last) = …`.

## Task 3

- `random::from_seed(seed)` makes the generator. `random::shuffle` returns a pair,
  and only the deck is needed.

## Task 4

- `list::fold` adds up the weights. A function's parameter can take a pair
  apart: `fn(sum, (_, weight)) { … }`.
- A recursive helper walks the table with the ticket: when the ticket is at
  most the item's weight, the item drops; otherwise go on with the rest of the
  table and the ticket minus that weight.

## Task 5

- `random::int_between(1, 4)` draws from the stream in context. Bind each roll
  with `let`, so that they are drawn in order.

## Task 6

- `use <- random::with_generator(random::from_seed(seed))`, then open a scope.
- Spawn one fiber per hero with `list::map` before you join any of them. Each
  fiber returns a pair of the hero and the roll.
