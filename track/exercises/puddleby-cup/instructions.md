# Puddleby Cup

Every spring, the village of Puddleby holds a football cup on the field
behind the bakery. The field is mostly mud, the goals are two pairs of
wellies, and the referee is the baker's grandmother. This year she wants
to keep the scores properly, and you are helping.

A score is a tuple `(home, away)`: the goals of the home team, then the
goals of the away team.

## 1. Half-time oranges

At half time, the bakery brings a crate of orange slices. Write
`share_oranges`, which takes the number of slices and the number of
players, and returns a tuple: how many slices each player gets, and how
many are left over for the referee.

```text
share_oranges(25, 11)  // (2, 3)
```

There is always at least one player, and the number of slices is never
negative.

## 2. Goal!

Write `add_goal`, which takes a score and the side that scored,
`"home"` or `"away"`, and returns the new score. When the referee shouts
anything else, the goal does not count and the score stays as it was.

```text
add_goal((1, 0), "away")  // (1, 1)
```

## 3. The verdict

Write `verdict`, which describes a final score:

| Score           | Verdict           |
| --------------- | ----------------- |
| `(0, 0)`        | `"goalless draw"` |
| any other draw  | `"score draw"`    |
| more home goals | `"home win"`      |
| more away goals | `"away win"`      |

## 4. Points

A win is worth 3 points, a draw 1 point each, and a loss nothing. Write
`points`, which returns the points of the home team and of the away team.

```text
points((2, 1))  // (3, 0)
points((1, 1))  // (1, 1)
```

## 5. The home record

The home team plays all its matches on its own mud. The referee keeps its
record for the season as a tuple of three numbers: how many matches the
home team won, drew and lost. Write `add_result`, which takes the record
so far and the score of one more match, and returns the new record.

```text
add_result((2, 1, 0), (1, 3))  // (2, 1, 1)
add_result((0, 0, 0), (2, 2))  // (0, 1, 0)
```
