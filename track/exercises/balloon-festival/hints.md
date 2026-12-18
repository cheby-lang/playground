# Hints

## Task 1

- `float::pi` is π. It needs `import std::float`.
- Write `4.0 / 3.0`, not `4 / 3`: whole numbers do not mix with floats,
  and `4 / 3` would be `1`.

## Task 2

- Compute the lift, take away the basket, and divide by the weight of a
  passenger.
- `float::floor` rounds down, because half a passenger cannot board. It
  returns `Ok(n)` or `Err(Nil)`: take it apart with `case`.
- A negative count means no passengers: `int::max` from `std::int`, or a
  guard, keeps the count from going below `0`.

## Task 3

- `float::from_int` turns the minutes into a `Float`.

## Task 4

- `float::to_fixed(amount, 2)` gives the text with two decimals.

## Task 5

- `float::round` rounds halves away from zero.
- It returns `Err(Nil)` for the values of a broken altimeter.

## Task 6

- A `case` on the minutes can catch `0` before you divide.
- Dividing a `Float` by `0.0` would not panic: it would give infinity or
  NaN, which is why the check matters.
