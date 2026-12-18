# Wool and Wick

At the end of Ropemaker's Row there is a shop so small that two customers
make a queue. Wool and Wick sells yarn, knitting needles and hand-poured
candles, and its owner, Tamsin, has just started selling online. Her
website needs a till.

The stub declares:

- `Product`: a product's `sku` (its short code, such as `"YRN-RED"`), its
  `name`, its `price` in pence and how many are in `stock`.
- `Shelf`, an alias for `List<Product>`: everything the shop sells.
- `Line`, an alias for `(String, Int)`: a product's code and how many of
  it a customer wants, always at least 1.
- `Basket`, an alias for `List<Line>`.
- `OrderError`: everything that can go wrong at the till.

## Prices

Write `format_price`, which writes a number of pence as pounds and pence,
with two digits of pence:

```text
format_price(340)   // "£3.40"
format_price(5)     // "£0.05"
format_price(1200)  // "£12.00"
```

## Finding products

Write `find`, which returns the product with a given code, or `None` when
the shelf has no such product.

## Tidy baskets

Customers click "add to basket" more than once, so a basket can have
several lines for the same product. Write `combine`, which merges them:
one line per product, with the quantities added up, in the order in which
each product first appears.

```text
combine([("YRN-RED", 2), ("CND-FIG", 1), ("YRN-RED", 3)])
// [("YRN-RED", 5), ("CND-FIG", 1)]
```

## The subtotal

Write `subtotal`, which prices a basket after combining it. Check the
lines in order and stop at the first problem:

- An empty basket is an `EmptyBasket` error.
- A code that is not on the shelf is `UnknownProduct` with the code.
- A quantity larger than the stock is `NotEnough`, with the code, the
  quantity wanted and the stock available.

Otherwise the subtotal is each price times its quantity, all added up.

## Discount codes

Write `apply_code`, which takes an amount (the subtotal of a basket) and
the code that the customer typed:

| Code          | Effect                                                         |
| ------------- | -------------------------------------------------------------- |
| `""`          | no code: the subtotal stays                                    |
| `"COSY10"`    | 10% off, the discount rounded down to whole pence              |
| `"BIGKNIT"`   | 500 off a subtotal of at least 3000, else `CodeNotValid(code)` |
| anything else | `UnknownCode(code)`                                            |

## Checkout

Write `checkout`, which takes the shelf, a basket and a code. It works out
the subtotal and applies the code, and returns the shelf with the bought
quantities taken out of stock, together with the price to pay. Any error
stops the checkout, and then nothing changes.

## Restocking

On Sunday evenings, Tamsin orders more stock. Write `restock`, which
returns the names of the products whose stock is below a minimum, the
emptiest first. Products with the same stock keep their shelf order.
