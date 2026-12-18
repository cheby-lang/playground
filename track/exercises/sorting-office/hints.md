# Hints

## Task 1

- String literals with `|` between them: `"Sat" | "Sun" => …`.

## Task 2

- Match on the whole delivery, with patterns inside patterns:
  `Delivery { parcel: Letter { stamps: 0 }, .. }`.
- The town is a string literal inside the `to` record.
- A `when` guard checks the length of a tube.

## Task 3

- `case parcel, express { … }` matches both at once.
- A `Tube` arm can ignore the second subject with `_`.
- Write the normal price of a packet as a helper, and double it for
  express.

## Task 4

- Recursion over the list, with `as` to keep the matched parcel:
  `[Tube(length) as tube, ..rest] when length > 100 => …`.
- Or put both kinds in one arm with an alternative:
  `[(Packet { grams: size, .. } | Tube(size)) as parcel, ..rest]`. Careful:
  the two kinds have different limits.

## Task 5

- `cheby doc string::split_once` splits at the first comma or space.
- `let guard Some((before, after)) = … else { Err(NoComma) }` reads each
  step without nesting.
- `guard town != "" else { … }` checks the town.
