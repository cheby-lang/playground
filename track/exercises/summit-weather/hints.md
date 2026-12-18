# Hints

## Task 1

- These are conditions rather than single values: use a `case` without a
  subject.
- The first condition that is `True` wins, so put the conditions in order
  from the lowest speed up.

## Task 2

- Use literal patterns, and join the codes of one sky with `|`.
- A `case` on an `Int` needs a last arm for every other value.

## Task 3

- A `case` can take both `Bool`s at once: `case wet, freezing { … }`.

## Task 4

- Use two subjects to look at the code and the speed together.
- A pattern can bind the speed to a name, and a guard such as `when s >= 90`
  can test it.
- An arm can combine alternatives and a guard: `71 | 73 | 75, s when …`.
- The order of the arms is the order of the rules.

## Task 5

- Give the results of `sky`, `wind_word` and `trail` names with `let`,
  then put the names into holes of the string.
- The exception is a `case` too: the subjects can be the code and the wind
  word.
