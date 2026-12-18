# Hints

## Task 1

- `use name <- list::map(names)`, then the label on the next line.
- `list::fold` calls its function with the total so far and the next
  weight, so write two binders: `use total, grams <- …`.

## Task 2

- `at_night` is an ordinary function: a `case` on whether the hour is at
  night, which calls `fly()` in one arm.
- In `send_letter`, `use <- at_night(hour)` has no binders, because `fly`
  takes no arguments.

## Task 3

- One `use … <- result::try(…)` line for each check.
- `int::parse` fails with `Err(Nil)`. Look up `result::replace_error` to
  give it the error the task asks for.
- A binder may not have the same name as a parameter, so call the checked
  place something else, such as `known`.
- Interpolation holds only names, so bind the coins with `let` first.

## Task 4

- Look up `option::then`.

## Task 5

- Look up `list::try_fold`. Its function takes the total and an order, and
  the order is a tuple: `use total, (place, grams) <- …`.
- `check_place`'s value is not needed. Bind it to `_`.
