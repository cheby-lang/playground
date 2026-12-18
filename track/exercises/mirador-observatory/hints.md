# Hints

## Task 1

- The attribute goes on the line above `pub fn host`:
  `@external(js, "./sky.mjs", "host")`.
- An export of a JavaScript module: `export const host = () => "javascript";`.

## Task 2

- In JavaScript, a regular expression such as `/^([0-9]+)°?$/` checks the
  whole text, and `Number` reads the digits.
- In Cheby, `string::remove_suffix(text, "°")` drops one degree sign, and
  `int::digits` accepts only digits, so no sign or space gets through. A very
  long number must not overflow: stop counting once it is past 90.

## Task 3

- `listLength` and `listGet` read the list, and `floatGet` turns each element
  into a number. `some(floatNew(x))` and `none()` make the result.
- In Cheby, `list::min` already does the job.

## Task 4

- In JavaScript, `split(",")`, `map` with `trim()`, and `filter` give an
  array, and `listNew(array)` makes it a `List`.
- In Cheby, the same steps are `string::split`, `string::trim` and
  `list::filter`, in a pipeline.

## Task 5

- The attribute `@async` goes below the `@external` line.
- `export const forecast = async (night) => { … }` returns a promise.
- `night % 3` is the remainder in both languages.
