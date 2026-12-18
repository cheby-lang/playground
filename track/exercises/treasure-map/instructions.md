# Instructions

On a stormy night, a bottle washes up on the beach of Gull Island. Inside is
the treasure map of Captain Marrow. Its clues count paces from the spot
where her rowing boat once landed. You decide to follow the map.

The island is a grid. A position is a tuple `(x, y)` of paces east and north
of the landing, so the landing itself is `(0, 0)`, and `(-2, 5)` is 2 paces
west and 5 paces north of it.

## 1. Take a few paces

Write `walk`, which takes a position, a direction and a number of paces, and
returns the new position. The directions are `"north"`, `"south"`,
`"east"` and `"west"`. Any other direction is a smudge on the map: stay
where you are.

```text
treasure::walk((0, 0), "north", 3)
// => (0, 3)
treasure::walk((2, 3), "west", 5)
// => (-3, 3)
```

## 2. Measure the distance

There are rocks and palms everywhere, so you can only walk along the grid.
Write `distance`, which returns how many paces separate two positions when
you walk east or west first, then north or south.

```text
treasure::distance((0, 0), (3, -4))
// => 7
```

## 3. Follow a clue

Each clue of the map has two legs, such as "5 paces north, then 2 paces
east". A leg is a tuple of a direction and paces. Write `follow`, which
takes a start and the two legs of a clue, and returns where you end up.

```text
treasure::follow((0, 0), ("north", 5), ("east", 2))
// => (2, 5)
```

## 4. Find the bearing

Write `bearing`, which takes two positions and tells in which direction the
second lies, seen from the first. The bearing is `"north"`, `"south"`,
`"east"` or `"west"`, or two of them joined by a `-` with north or south
first, such as `"south-west"`. When the positions are the same, the bearing
is `"here"`.

```text
treasure::bearing((0, 0), (3, 4))
// => "north-east"
treasure::bearing((1, 1), (1, -6))
// => "south"
```

## 5. Write it down

Write `dig_report`, which follows a clue from the landing and writes down
where to dig: the distance from the landing, the bearing, and the spot.

```text
treasure::dig_report(("north", 5), ("east", 2))
// => "Dig 7 paces north-east of the landing, at (2, 5)."
```

When a clue leads back to the landing, the report is different:

```text
treasure::dig_report(("east", 6), ("west", 6))
// => "Dig right at the landing, at (0, 0)."
```
