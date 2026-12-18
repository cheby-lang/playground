# Talent Show

Every August the end of the pier at Saltmarsh-on-Sea becomes a stage for
the Starlight Talent Show. A juggling postman, a choir of grandmothers, a
dog that can count to four: anyone may enter. Three judges give each act
points, and the stage manager needs lists in all sorts of orders. You
write them in `src/judges.cheby`.

Each act is an `Act` record with its `name`, its `score` from the judges,
and its length in `minutes`. The lists you get are in the order in which
the acts signed up. The examples below use this year's line-up, in
sign-up order:

| Name             | Score | Minutes |
| ---------------- | ----- | ------- |
| Juggling Postman | 21    | 4       |
| Granny Choir     | 27    | 6       |
| Counting Dog     | 27    | 2       |
| banjo Bob        | 15    | 4       |
| Bubbles          | 21    | 4       |

## 1. Compare two scores

Write `by_score`, which compares two acts by their scores: `Less` when the
first act scored less than the second, `Greater` when it scored more, and
`Equal` when they scored the same.

```cheby
let postman = judges::Act { name: "Juggling Postman", score: 21, minutes: 4 }
let choir = judges::Act { name: "Granny Choir", score: 27, minutes: 6 }
assert judges::by_score(postman, choir) == Less
```

## 2. The leaderboard

Write `leaderboard`, which lists the acts with the highest score first.
Acts with the same score stay in the order in which they signed up.

For this year's line-up the leaderboard is Granny Choir, Counting Dog,
Juggling Postman, Bubbles and banjo Bob.

## 3. The ranking

The leaderboard is not fair to acts that signed up late. Write
`ranking`, which lists the acts with the highest score first, and acts with
the same score in the alphabetical order of their names.

For this year's line-up the ranking is Counting Dog, Granny Choir,
Bubbles, Juggling Postman and banjo Bob.

## 4. The running order

The stage manager wants the short acts first, while the crowd is still
arriving. Write `running_order`, which lists the acts from the shortest to
the longest. Acts of the same length go in the alphabetical order of their
names, where upper and lower case count as the same: `"banjo Bob"` comes
before `"Bubbles"`.

For this year's line-up the running order is Counting Dog, banjo Bob,
Bubbles, Juggling Postman and Granny Choir.

## 5. The winner

Write `winner`, which returns the act at the top of the ranking, or `None`
when no act entered. This year's winner is the Counting Dog.

## 6. The programme

The printed programme lists the acts in their natural order. That order
is by name, as `string::compare` orders names: every upper-case letter
comes before every lower-case one. Of two acts with the same name, the one
with the higher score comes first. Write the function `compare`, which
gives acts that order. With it, `list::sort` and `<` work on acts:

```cheby
let postman = judges::Act { name: "Juggling Postman", score: 21, minutes: 4 }
let choir = judges::Act { name: "Granny Choir", score: 27, minutes: 6 }
assert list::sort([postman, choir]) == [choir, postman]
assert choir < postman
```
