# Hedgehog Hotel

Under the old oak at the bottom of Mrs Bramble's garden there is a hotel
for hedgehogs. Guests arrive tired and hungry, stay for a few nights and
leave fat and happy. Mrs Bramble's guest book is full of crossed-out
lines, so she wants to keep it in Cheby.

The stub already declares two record types:

- `Room`: a `wing` of the hotel and a room `number` in it.
- `Guest`: a hedgehog's `name`, its `favourite_snack`, how many `nights`
  it has stayed, its `hunger` from 0 (full) upward, and its `room`.

## 1. Check in

Write `check_in`, which takes a name and a favourite snack and returns a
new `Guest`. New guests have stayed 0 nights, arrive with a hunger of 10
after their long walk, and get room 1 of the `"Garden"` wing.

## 2. Door signs

Every room has a sign on its door. Write `door_sign`, which returns the
text of a guest's sign:

```text
Prickles loves beetles (night 3)
```

## 3. Snack time

Write `feed`, which gives a guest some snacks. Each snack lowers its
hunger by one, but hunger never goes below 0: a full hedgehog simply
stops eating. Nothing else about the guest changes.

## 4. Another night

Write `next_night`, which counts one more night for a guest. A guest whose
stay reaches 7 nights has earned the best room in the house: it moves to
room 1 of the `"Moss Suite"` wing. Every other guest stays where it is.

## 5. Next door

Hedgehogs like to snuffle around. Write `move_next_door`, which moves a
guest to the room with the next number in the same wing.

## 6. Roommates

Two guests are roommates when they share a room: the same wing and the
same number. Write `roommates`, which says whether two guests are
roommates.
