# Sorting Office

The post office of Little Wobbling has bought a second-hand sorting
machine. It hums, it clanks, and it understands nothing. Postmistress
Agatha wants it to sort the post before the van leaves at six, and she has
written down her rules.

The stub declares the types of the post:

- `Parcel`: a `Letter` with some `stamps`, a `Packet` of some `grams` that
  may be `fragile`, or a `Tube` of some length in centimetres.
- `Address`: a house `number`, a `street` and a `town`.
- `Delivery`: a `parcel` and the address it goes `to`.
- `LabelError`: what can be wrong with a handwritten label.

## 1. Rounds

The van goes out on weekdays. Write `day_kind`, which takes the short name
of a day and says what kind of day it is: `"Sat"` and `"Sun"` are a
`"rest day"`, `"Mon"` to `"Fri"` are a `"round day"`, and anything else is
`"not a day"`.

## 2. Handling

Write `handling`, which tells the machine how to treat a delivery. Agatha's
rules are checked from top to bottom, and the first that applies wins:

1. A letter with no stamps goes back: `"return to sender"`.
2. Anything for the town of `"Lighthouse Point"` goes by `"boat"`.
3. A fragile packet is handled with `"care"`.
4. A tube longer than 100 cm is `"oversize"`.
5. Everything else is `"standard"`.

## 3. Postage

Write `postage`, which returns the price of sending a parcel, in pence,
by normal or by express post:

| Parcel | Normal                           | Express                |
| ------ | -------------------------------- | ---------------------- |
| letter | 70                               | 150                    |
| packet | 200, plus 100 per full 500 grams | twice the normal price |
| tube   | 400                              | 400                    |

A packet of 1200 grams costs 200 + 2 × 100 = 400 normally, and 800 by
express. Tubes are awkward, and nobody pays extra to hurry them.

## 4. The heavy sack

Some parcels are too heavy for the van's shelves and go into a separate
sack: packets of more than 2000 grams and tubes longer than 100 cm. Write
`heavy_sack`, which returns those parcels, in their original order.

## 5. Reading labels

Labels are written by hand, like `"12 Elm Street, Riverton"`: a house
number and a street, a comma, then the town. Write `read_label`, which
turns a label into an `Address`, checking in this order:

1. Without a comma, the error is `NoComma`.
2. The part before the first comma, without spaces around it, must
   be a number, a space and a street. Without a space, the error is
   `NoStreet`.
3. The text before that space must be a whole number, or the error is
   `BadNumber` with that text.
4. The town is the part after the comma, without spaces around it. If
   nothing is left, the error is `NoTown`.

The street keeps everything after the number's space, without spaces
around it.

```text
read_label("12 Elm Street, Riverton")
// Ok(Address { number: 12, street: "Elm Street", town: "Riverton" })
```
