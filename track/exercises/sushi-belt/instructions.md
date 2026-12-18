# Instructions

The Spinning Fish is a sushi bar with a conveyor belt. The chef stands at one
end and puts plates on the belt; the diners sit along it and take whatever
they like. The belt has a fixed number of slots, and when it is full, the chef
has to wait.

The owner wants to simulate an evening before buying a longer belt. In the
simulation the belt is a channel of `Plate`s, the chef holds its `Sender` and
the diners hold its `Receiver`. A belt has **stopped** when its channel is
closed.

## 1. Load the belt

Write `place_plates`. It puts the plates on the belt one by one, in order,
waiting whenever the belt is full. It returns how many plates went on. If the
belt stops, because every diner has left, the chef keeps the rest of the
plates and stops too.

```text
place_plates(belt, [tuna, salmon, eel])
// => 3
```

## 2. Take plates off

Write `take_plates`. It takes `count` plates off the belt, in the order they
arrive, waiting for each one. When the belt has stopped and nothing is left on
it, the diner stops waiting, and `take_plates` returns the plates taken so
far.

```text
take_plates(belt, 2)
// => [tuna, salmon]
```

## 3. A quick try

A busy chef does not want to stand and wait. Write `try_place`, which puts a
plate on the belt only when that needs no waiting, and returns a `Placement`:

- `Placed` when the plate went on,
- `BeltFull` when there was no room, which on a belt of 0 slots means that no
  diner was waiting for a plate right then,
- `BeltStopped` when the belt has stopped.

## 4. Grab one

A diner in a hurry grabs a plate only if one is passing right now. Write
`grab`, which returns `Some(plate)` when a plate waits on the belt and `None`
otherwise, even when the belt has stopped.

## 5. A whole dinner

Now put it together. Write `dinner`, which runs an evening on a new belt of
`slots` slots. The chef places every plate from a fiber of their own, and the
diner, the body of the scope, takes plates off until the belt stops. `dinner`
returns the diner's plates, which should be every plate, in order.

Think about how the diner knows that the chef has finished.

```text
dinner([tuna, salmon, eel], 2)
// => Ok([tuna, salmon, eel])
```

## 6. The bill

At the end of the evening the diner pays for every plate. Write `bill`, which
takes plates off the belt until it has stopped and is empty, and returns the
sum of their prices.

```text
bill(belt)  // with tuna (3), salmon (4) and eel (6) on it
// => 13
```
