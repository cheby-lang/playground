# Instructions

The Owl & Kettle is a small café by the canal. Its owner, Theo, was tired of
smudged chalk, so he bought a secondhand printer that prints the menu on a
roll of paper. The printer knows nothing but letters: every line must be laid
out with dots and spaces to an exact width. Write the module that does it.

Prices are whole cents, an `Int` that is never negative, and a width is a
number of characters. Count characters with `string::length`.

## Prices

Write `price`, which shows cents as a price with two decimals.

```text
menu::price(350)
// => "3.50"
menu::price(5)
// => "0.05"
menu::price(1200)
// => "12.00"
```

## Menu lines

Write `menu_line`, which takes an item, its price in cents and a width.
Each line of the menu is the item, then dots, then the price, exactly
`width` characters long:

```text
Tea.........2.50
Hot chocolate...3.90
```

There are always at least two dots. When the item is too long for that, it is
cut short and ends with a `~`, so that the line still fits. You may assume
that the width always leaves room for the price, two dots and the `~`.

For a line of 16 characters with a price of `3.75`, the item may use at most
16 - 4 - 2 = 10 characters. `Blueberry muffin` is longer, so it keeps its
first 9 characters, `Blueberry`, followed by the `~`:

```text
menu::menu_line("Tea", 250, 16)
// => "Tea.........2.50"
menu::menu_line("Blueberry muffin", 375, 16)
// => "Blueberry~..3.75"
```

## Centred text

Write `centered`, which puts spaces before and after a text so that it sits
in the middle of a line of `width` characters. When the spaces cannot be
shared equally, the extra one goes after the text. A text as long as the line
or longer is returned as it is.

```text
menu::centered("MENU", 10)
// => "   MENU   "
menu::centered("TEA", 10)
// => "   TEA    "
```

## The header

The menu starts with a header of three lines: a line of `=` as wide as the
menu, the title in capitals and centred, and another line of `=`. Write
`header`, which returns the three lines joined by line breaks.

```text
==========
 OWL TEA
==========
```

```text
menu::header("owl tea", 10)
// => "==========\n OWL TEA  \n=========="
```

## Today's special

Every day, one item is cheaper. Write `special`, which takes the item, its
price in cents and a discount in percent, and writes the line for the board.
The new price is rounded down to a whole cent.

```text
menu::special("Scone", 300, 20)
// => "Today: Scone 3.00, now 2.40!"
```

A discount of 0 is no special at all, so the line is just
`"Today: Scone 3.00"`. A discount of 100 or more makes the item free:
`"Today: Scone 3.00, now free!"`.
