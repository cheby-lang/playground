# Hints

## Task 1

- `channel::send(belt, plate)` returns `Ok(Nil)` when the plate went on and
  `Err(plate)` when the belt has stopped.
- Walk the list with recursion and count as you go. A helper with an extra
  parameter for the count keeps the recursion a tail call.

## Task 2

- `channel::receive(belt)` returns `Ok(plate)`, or `Err(Nil)` once the belt
  has stopped and is empty.
- Recursion again: stop when `count` reaches 0 or the belt says `Err(Nil)`.

## Task 3

- Look up `cheby doc channel::send_now`.
- Its error is a `channel::Refused`, with the variants `channel::Full(plate)`
  and `channel::Closed(plate)`. Match them in a `case`.

## Task 4

- Look up `cheby doc channel::receive_now`.
- It returns an `Option` of a `Result`, so the `case` has three arms.

## Task 5

- Open a scope, make the channel with `channel::new::<Plate>(slots)`, and spawn
  the chef with `place_plates` from task 1.
- The chef's fiber holds the only `Sender`. When the fiber ends, the
  `Sender` is gone and the channel closes.
- `channel::to_list` receives until the channel closes.

## Task 6

- Look up `cheby doc channel::fold`.
- The accumulator is the total so far; `plate.price` is a plate's price.
