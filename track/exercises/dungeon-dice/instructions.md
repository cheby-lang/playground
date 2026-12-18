# Instructions

The Dungeon Club meets every Thursday in the back room of a bakery, and its
games end in arguments: was that really a natural twenty? So the club now
plays with a computer, which draws every die, card and treasure from a seed.
At the end of the evening the seed goes into the club's book, and anyone can
replay the game to settle a dispute.

That only works if every game master's toolkit draws in exactly the same way,
so the club's rules say how each draw is made. Follow them to the letter.

## 1. Roll a die

A die of `sides` sides shows a number from 1 to `sides`. Write `roll`, which
rolls one die with `random::next_int_between` and returns the number with the
generator for the next draw.

```text
roll(random::from_seed(42), 6)
// => (2, <the next generator>)
```

## 2. Roll a handful

Write `roll_many`, which rolls `count` dice of `sides` sides one after another,
each from the generator that the roll before it left, and returns the rolls in
order, together with the generator after the last roll.

```text
roll_many(random::from_seed(42), 5, 6)
// => ([2, 2, 1, 1, 5], <the generator after them>)
```

## 3. Shuffle the deck

The club's card games start with a fresh shuffle. Write `shuffle_deck`, which
shuffles the cards with `random::shuffle` and a generator made from the
game's seed.

```text
shuffle_deck(9, ["dragon", "knight", "witch", "troll", "bard"])
// => ["knight", "bard", "dragon", "witch", "troll"]
```

## 4. Loot

When a monster falls, something drops. A loot table lists items with weights:
an item of weight 4 drops four times as often as one of weight 1, and an item
of weight 0 never drops. Write `loot`, which draws the item that drops, the
club's way:

1. Add up the weights of the table. When the total is 0, which includes an
   empty table, nothing drops: return `None` and the generator as it was,
   without drawing.
2. Otherwise draw a ticket from 1 to the total with
   `random::next_int_between`.
3. Walk the table from the top. The first item takes the tickets from 1 to its
   weight, the second the next ones, and so on. The item that the ticket falls
   on drops.

```text
loot(generator, [("gold", 5), ("gem", 1), ("rat", 4)])
// ticket 4 => Some("gold"), ticket 6 => Some("gem"), ticket 9 => Some("rat")
```

## 5. A goblin attacks

Monsters are run by a script that does not pass generators around. It runs in
a seeded stream instead. Write `goblin_attack`, which rolls two four-sided dice
with `random::int_between`, one after the other, and returns their sum.

```text
random::with_generator(random::from_seed(13), goblin_attack)
// => 6
```

## 6. Initiative

At the start of a fight every hero rolls a twenty-sided die, all at the same
time. Write `initiative`. Under a seeded stream made from `seed`, it starts
one fiber per hero, in the order of `heroes`, and each fiber rolls
`random::int_between(1, 20)` for its hero. It returns each hero with their
roll, in the order of `heroes`. The same seed must always give the same rolls,
whichever fiber happens to run first.

```text
initiative(99, ["Ilsa", "Brom", "Wren"])
// => Ok([("Ilsa", 16), ("Brom", 1), ("Wren", 20)])
```
