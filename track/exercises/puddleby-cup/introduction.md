# Tuples

Some values come in pairs. A point on a map has a column and a row. A
division has a quotient and a remainder. A football match has the goals of
each team. You could give each such pair a type of its own, but often a
**tuple** is all you need: a fixed number of values, side by side, written
in parentheses.

## Making tuples

A tuple is a list of values between `(` and `)`, separated by commas. Its
type is written the same way, with the types of its parts:

```cheby
fn origin() -> (Int, Int) {
  (0, 0)
}

fn parrot() -> (String, Int) {
  ("Polly", 42)
}

fn weather() -> (String, Float, Bool) {
  ("gale", 9.5, True)
}

test "tuples are values" {
  assert origin() == (0, 0)
  assert parrot() == ("Polly", 42)
  assert weather() != ("calm", 0.0, False)
}
```

The parts may have different types, and their order matters:
`(String, Int)` and `(Int, String)` are two different types. A tuple has
at least two parts, so `(5)` is just `5` in parentheses.

Tuples are compared part by part, so two tuples are `==` when every part
is. They can be printed for debugging with `{pair:?}` in a string, like
any other value.

The most common use of a tuple is to give back two results from one
function:

```cheby
/// How many whole hours and minutes there are in `minutes`.
fn hours_and_minutes(minutes: Int) -> (Int, Int) {
  (minutes / 60, minutes % 60)
}

test "two results at once" {
  assert hours_and_minutes(135) == (2, 15)
}
```

## Taking tuples apart

A tuple has no `.0` or `.first`. To read its parts, you take it apart
with a **pattern** that has the same shape, and give each part a name:

```cheby
fn describe(parrot: (String, Int)) -> String {
  let (name, age) = parrot
  "{name} is {age} years old"
}

test "a let pattern names the parts" {
  assert describe(("Polly", 42)) == "Polly is 42 years old"
}
```

`let (name, age) = parrot` binds `name` to the first part and `age` to
the second. This style has a nice side effect: every part of a tuple gets a
real name where it is used, so the code says what the parts mean.

When you do not need a part, write `_` in its place:

```cheby
fn age_of(parrot: (String, Int)) -> Int {
  let (_, age) = parrot
  age
}

test "an underscore skips a part" {
  assert age_of(("Polly", 42)) == 42
}
```

## Tuples in `case`

`case` takes tuples apart too, and its patterns can hold literal values
and `_`. The arms are tried from top to bottom, and the first one that
fits wins:

```cheby
fn where_is(point: (Int, Int)) -> String {
  case point {
    (0, 0) => "at the origin"
    (0, _) => "on the vertical axis"
    (_, 0) => "on the horizontal axis"
    (x, y) when x == y => "on the diagonal"
    _ => "somewhere else"
  }
}

test "case matches the shape of a tuple" {
  assert where_is((0, 0)) == "at the origin"
  assert where_is((0, 7)) == "on the vertical axis"
  assert where_is((3, 0)) == "on the horizontal axis"
  assert where_is((4, 4)) == "on the diagonal"
  assert where_is((1, 2)) == "somewhere else"
}
```

A `when` guard after a pattern adds a condition that must hold too. Here
`(x, y) when x == y` takes the point apart and then checks the parts.

## A new tuple from an old one

A tuple never changes, like every value in Cheby. A function that "updates"
a tuple takes it apart and returns a new one, and the old tuple stays as it
was. Here a pair holds the lightest and the heaviest weight seen so far:

```cheby
/// The lightest and the heaviest weight, after one more `weight`.
fn with_weight(range: (Int, Int), weight: Int) -> (Int, Int) {
  let (low, high) = range
  case {
    weight < low => (weight, high)
    weight > high => (low, weight)
    _ => range
  }
}

test "a new tuple from an old one" {
  let start = (5, 5)
  let wider = with_weight(with_weight(start, 3), 9)
  assert wider == (3, 9)
  assert start == (5, 5)
}
```

Each call hands its result to the next one. A pair such as `(low, high)`
that travels from call to call is a common way to keep track of two things
at once. You will meet it again in the lessons on recursion and on lists.

## When not to use a tuple

A tuple is perfect for two or three values whose meaning is clear from the
place they are used. Beyond that it gets hard to read: what was the third
part of `(String, Int, Int, Bool)` again? Cheby warns about tuples of
four or more parts, and about tuples inside tuples, and suggests a named
type instead. The next lesson, on records, shows how to write one.

## Summary

- A tuple groups a fixed number of values: `(1, "one")` has the type
  `(Int, String)`.
- Tuples compare part by part with `==`.
- Read a tuple with a pattern: `let (x, y) = point`. Use `_` for a part
  you do not need. There is no `.0`.
- `case` matches tuples, with literals, `_` and `when` guards inside.
- A function that updates a tuple returns a new tuple. The old one stays
  as it was.
- Use a tuple for two or three values. For more, write a record.
