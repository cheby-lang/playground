# Hints

## Task 1

- `string::split(text, ":")` gives the parts. A `case` on the list with the
  pattern `[hours, minutes]` matches exactly two parts.
- `int::parse` accepts a sign, as in `"+7"`, and any number of digits.
  `int::digits` is stricter: it gives the value of each digit, or an `Err`
  for any other character. A pattern `[tens, ones]` then demands two of them.
- Write the check of a two-digit number once, as a `priv` helper with the
  highest value as a parameter.

## Task 2

- `to - from` is right within one day. When it is negative, the train went
  past midnight: add the 1440 minutes of a day.

## Task 3

- An inspection is a list of `assert` lines, such as
  `assert parser("00:00") == Ok(0)`.
- For each rule, check the last value that is allowed and the first one that
  is not: `"23:59"` and `"24:00"`, `"00:00"` too.
- Use a time whose hours and minutes differ, such as `"01:02"`, to catch a
  parser that mixes them up.
- Compare whole errors, `== Err("bad time: 24:00")`, not only that some error
  came back.

## Task 4

- Check a gap within a day, a time to itself, and gaps across midnight, in both
  directions.
- `(1439, 0)` is the shortest gap across midnight.

## Task 5

- Two `use … <- result::try(…)` lines read both times, in order.
- A test with a `Result` body ends with `Ok(Nil)`.
