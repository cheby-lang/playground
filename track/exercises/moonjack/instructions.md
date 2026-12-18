# Moonjack

On Tranquility Base, the night shift lasts fourteen Earth days, and the
crew passes it with Moonjack, a card game invented on the first
expedition. The cards are worn, the rules are on a sticky note, and every
argument about them ends in a sulk. The base commander asks you to write
a referee.

## The cards

A Moonjack deck has four suits, each written with one letter: Moons `M`,
Suns `S`, Comets `C` and Rockets `R`. The ranks are the numbers 2 to 10,
the Jack `J`, the Queen `Q`, the King `K` and the Ace `A`. A card is
written as its rank followed by its suit, such as `"QR"` for the Queen of
Rockets or `"10M"` for the 10 of Moons.

The stub has a placeholder `Card` type. Design it yourself: the tests only
use the functions below, never the inside of a card.

## The rules

- A number card is worth its number. The Jack, Queen and King are worth 10.
- An Ace is worth 11, unless that would take the hand over 27. Then it is
  worth 1. With several Aces, as many as possible are worth 11 without
  the hand going over 27.
- A hand worth more than 27 is **bust**.
- A hand of exactly three cards worth exactly 27 is a **Moonjack**.

## Read a card

Write `parse_card`, which reads a card such as `"QR"` or `"10M"`. Anything
that is not a card, such as `"1M"`, `"QX"` or `""`, gives `None`. Ranks and
suits are upper case.

## Name a card

Write `card_name`, which returns the full name of a card:
`"Queen of Rockets"`, `"10 of Moons"`, `"Ace of Suns"`, `"2 of Comets"`.

## Read a hand

Write `parse_hand`, which reads cards separated by spaces, such as
`"AS KR 6M"`. When any of them is not a card, the whole hand is `None`. A
hand with no cards is `Some` of an empty list.

## Count a hand

Write `hand_value`, which returns what a hand is worth, with Aces counted
by the rules above.

```text
"KR 9M"     // 19
"AS KR 6M"  // 27
"AS AM KR"  // 22: one Ace is worth 11, the other 1
```

## Judge a round

Write `winner`, which takes the player's hand and the dealer's hand and
returns `"player"`, `"dealer"` or `"push"` for a draw:

1. A player who is bust loses, whatever the dealer has.
2. Otherwise, a dealer who is bust loses.
3. A Moonjack beats any other hand, and two Moonjacks are a push.
4. Otherwise the hand worth more wins, and equal hands are a push.

## The dealer's turn

The dealer has no choice in Moonjack: she draws cards while her hand is
worth less than 23, and stops at 23 or more. Write `dealer_plays`, which
takes the dealer's hand and the deck, draws cards from the front of the
deck one at a time, and returns her final hand, with the drawn cards
added at the end in the order they were drawn. If the deck runs out, she
stops.
