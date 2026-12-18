# Scoop Shop

Pete sells ice cream from a little cart on the beach. Customers shout their
orders over the sound of the waves, so Pete wants a till that understands
them. The stub declares three types:

- `Flavour`: `Vanilla`, `Chocolate`, `Strawberry` or `Pistachio`.
- `Container`: a `Cup`, a `Cone`, or a `WaffleCone` that may be `dipped`
  in chocolate.
- `Treat`: what a customer orders. That is a number of `Scoops` of one
  flavour in a container, a milk `Shake` of one flavour, or a glass of
  `Water`.

Prices are in cents.

## 1. Flavour names

Write `flavour_name`, which returns the name of a flavour in lower case,
such as `"pistachio"`.

## 2. Containers

Write `container_price`. A cup is free, a cone costs 50, a waffle cone
costs 120, and dipping a waffle cone in chocolate costs 50 more.

## 3. The bill

Write `price`:

- Scoops cost 150 each, plus the price of the container.
- A shake costs 400, except a pistachio shake, which costs 450.
- Water is free: it is a hot day, and Pete is kind.

## 4. Read the order back

Pete reads every order back to the customer. Write `describe`:

| Treat                                                      | Description                          |
| ---------------------------------------------------------- | ------------------------------------ |
| `Scoops { flavour: Vanilla, count: 1, container: Cup }`    | `"1 scoop in a cup"`                 |
| `Scoops { flavour: Chocolate, count: 2, container: Cone }` | `"2 scoops in a cone"`               |
| two scoops in a `WaffleCone { dipped: False }`             | `"2 scoops in a waffle cone"`        |
| two scoops in a `WaffleCone { dipped: True }`              | `"2 scoops in a dipped waffle cone"` |
| `Shake(Strawberry)`                                        | `"a strawberry shake"`               |
| `Water`                                                    | `"a glass of water"`                 |

Write `"scoop"` for a single scoop. Every other number, zero included,
is `"scoops"`.

## 5. Sold out

When a flavour runs out, Pete swaps it for another. Write `substitute`,
which takes an order, the flavour that ran out and the flavour to use
instead, and returns the order with scoops or a shake of the missing
flavour swapped. Other flavours stay as they are. The number of scoops and
the container stay the same, and water is still water.
