# Hints

## Task 1

- One `case` arm per variant: `Vanilla => "vanilla"`.

## Task 2

- A named-field variant matches with braces: `WaffleCone { dipped: True }`.
- You can also bind the field and decide with another `case`.

## Task 3

- `cheby doc list::length` counts the flavours of a `Scoops` order.
- Reuse `container_price` from task 2.
- A pattern can hold a variant inside a variant: `Shake(Pistachio)`.

## Task 4

- Write a small helper for the container's words, the way task 2 did for
  its price.
- A `case` on the number of scoops, with an arm for `1`, picks between
  `"scoop"` and `"scoops"`.

## Task 5

- Write a helper that swaps one flavour: compare it with `==`.
- `cheby doc list::map` swaps every flavour of a list.
- Build the new order with the same constructor you matched:
  `Scoops { flavours: …, container }`.
