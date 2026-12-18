# Moon Hotel

The Moon Hotel has one room with a view of the Earth, and everybody wants it.
Its manager, Mr Abernathy-Oduya, keeps the room's bookings for the year in a
ledger, and he has never once let a night be sold twice. Now the ledger is
going digital, and he has written the tests himself. Several of them are
property tests that throw hundreds of booking sequences at your code, and
compare the answers with his own slow and simple method: a list of every
booked night.

The hotel's year has nights 1 to 366. A **stay** runs from the night a guest
checks in, `first`, to the morning the guest leaves, `last`: a stay with
`first: 10, last: 13` is the nights 10, 11 and 12, and night 13 is free for the
next guest.

The package has two modules. Write both.

## `stay`: one stay

- `new(first, last)` makes a stay, or gives the first rule it breaks:
  `"a stay needs at least one night"` when `last` is not after `first`, then
  `"the hotel opens on night 1"` when the stay starts too early, then
  `"the hotel closes after night 366"` when it has a night after that.
- `nights` counts the nights of a stay, and `contains` says whether a night is
  one of them.
- `overlap(a, b)` is the nights that both stays share, as a stay, or `None`
  when they share none.
- `without(a, b)` is what is left of `a` once the nights of `b` are taken out,
  as a list: no stay, one stay, or two stays in order when `b` falls in the
  middle of `a`.

## `calendar`: the room's year

A `Calendar` keeps its stays sorted by their first night, and no two of them
share a night. Two stays may meet: one guest leaves on the morning the other
arrives.

- `empty()` is a year with nothing booked.
- `book(calendar, wanted)` books a stay, or refuses with
  `"night <n> is taken"`, naming the first night of `wanted` that is already
  booked.
- `cancel(calendar, freed)` frees the nights of `freed`, whether they are a
  whole stay, part of one, or parts of several.
- `is_free` tells whether a night is free, and `booked_nights` counts the
  booked ones.
- `free_stays` lists the free nights as stays, in order, each as long as it
  can be. An empty year is one free stay, from night 1 to the morning of 367.
- `longest_free` is the longest free stay, the earliest one when several are
  equally long, or `None` when every night is booked.

Write `stay` first: `calendar` is much shorter when it leans on `overlap` and
`without`.
