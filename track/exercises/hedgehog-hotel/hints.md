# Hints

## Task 1

- Build the guest with `Guest { … }`, giving every field a value.
- The room is a record too: `Room { wing: …, number: … }`.
- The parameters are called like the fields, so punning saves typing.

## Task 2

- Interpolation reads fields directly: `"{guest.name}"`.

## Task 3

- `Guest { ..guest, hunger: … }` keeps every other field.
- `cheby doc int::max` picks the larger of two numbers.

## Task 4

- Compute the new number of nights first with `let`, then decide with
  `case` whether the room changes.
- A new room is a whole new `Room { … }` value for the `room` field.

## Task 5

- A field path in a record update reaches inside the room:
  `Guest { ..guest, room.number: … }`.

## Task 6

- Two records are `==` when all their fields are.
