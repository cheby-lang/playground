# Hints

## Task 1

- `cheby doc string::trim` removes the spaces, and `cheby doc int::parse`
  reads the number.
- `int::parse` fails with `Nil`. `cheby doc result::replace_error` turns
  that into your own error.

## Task 2

- A `case` without a subject can check both ends of the range, and so can
  a `when` guard.

## Task 3

- `cheby doc list::find` gives an `Option`. `cheby doc option::to_result`
  turns it into a `Result`.
- Then decide on `bike.rented`.

## Task 4

- `cheby doc string::split_once` splits at the first space, and gives an
  `Option` of a tuple.
- Write each step as `use x <- result::try(step)`, and end with
  `Ok(Rental { … })`.
- `use` can take the tuple apart too: `use (left, right) <- result::try(…)`.

## Task 5

- One `case` arm for each variant of `RentalError`.

## Task 6

- `cheby doc list::try_map`.

## Task 7

- `list::map` every request through `rent`, then
  `cheby doc result::partition`.
- Add up the prices of the rentals with `list::fold`, or with `list::map`
  and `list::sum`.
