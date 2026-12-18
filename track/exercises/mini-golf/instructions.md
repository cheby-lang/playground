# Instructions

At the end of the pier at Windmill Cove lies a crazy golf course of eighteen
holes: through the sails of a windmill, past a snoring dinosaur, over the
lip of a volcano that puffs real smoke. Players write their scores on paper
cards, and arguments about the totals have grown loud. The owner, Bettina,
wants the scores printed by the new till. Write the module behind it.

Every hole has a _par_, the number of strokes a good player needs, from 1
to 6. A player's _strokes_ are how many hits the ball took to drop into the
hole.

## Score names

Write `score_name`, which names the score of a hole from its par and the
strokes:

- A ball in the hole with the first stroke is a `"hole in one"`, whatever
  the par.
- Otherwise the name depends on the strokes minus the par: 3 or more under
  par is an `"albatross"`, 2 under is an `"eagle"`, 1 under is a
  `"birdie"`, equal is `"par"`, 1 over is a `"bogey"`, 2 over is a
  `"double bogey"` and 3 over is a `"triple bogey"`.
- More than that is written as the number, such as `"5 over par"`.

```text
golf::score_name(3, 2)
// => "birdie"
golf::score_name(2, 7)
// => "5 over par"
```

## Picking up

Queues grow behind slow players, so a ball still not in the hole after 7
strokes is picked up, and the hole counts as 7 strokes. Write
`counted_strokes`.

```text
golf::counted_strokes(11)
// => 7
```

## Points

Windmill Cove plays for points as well as strokes. A hole is worth 2 points,
plus 1 for every stroke under par, minus 1 for every stroke over par, but
never less than 0. A hole in one earns 2 bonus points on top. Write
`points`, which takes the par and the counted strokes.

```text
golf::points(4, 3)
// => 3
golf::points(3, 1)
// => 6
```

## The card

The till prints one line per hole. It uses the counted strokes everywhere,
and writes `1 stroke` and `1 point` but `2 strokes` and `0 points`.
Write `card_line`, which takes the number of the hole, its par and the
strokes as the player reports them.

```text
golf::card_line(7, 3, 1)
// => "Hole 7, par 3: 1 stroke, hole in one, 6 points"
golf::card_line(12, 2, 9)
// => "Hole 12, par 2: 7 strokes, 5 over par, 0 points"
```

## Handicaps

Regulars have a handicap, a `Float` such as `10.4` that says how many
strokes worse than par they usually play. In the Sunday competition, three
quarters of a player's handicap are taken off their total. That amount is
first rounded to the nearest whole stroke, with halves rounded away from
zero.

A handicap can be negative for the best players, which raises their total.
The till stores a missing handicap as NaN, which counts as no handicap.
However large the handicap, the net total is never below 18, one stroke a
hole. Write `net_total`, which takes the total and the handicap.

```text
golf::net_total(60, 10.0)
// => 52
```
