# Hints

## General

- A card is a rank and a suit. A variant type for each, and a record that
  holds both, makes every later task a `case`.
- A rank with a number can be a variant that carries it, such as
  `Number(Int)`.
- `cheby doc string::last` and `cheby doc string::drop_end` split a card's
  text into its rank and its suit. String literal patterns read the rest.
- `cheby doc string::words` splits a hand, and `cheby doc option::all`
  turns a list of options into an option of a list.
- For the Aces: count every Ace as 1 first, then turn Aces into 11s, one at
  a time, while the hand stays at 27 or below.
- For `winner`, describe each hand first, for example as a variant with
  `Bust`, `Moonjack` and `Points(Int)`, then match both descriptions at
  once with `case player, dealer { … }`.
- `dealer_plays` is a recursion over the deck, with the hand so far as its
  accumulator.
