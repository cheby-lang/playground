# Hints

## Task 1

- A `case` on `heard` with an arm for `Ok(message)` and one for `Err(Nil)`.

## Task 2

- Build a selector with `selector::new()` and one `selector::receive` arm per
  line, then call `selector::select`.
- An arm's function gets what `channel::receive` would return. Your `signal`
  from task 1 already turns that into a `Signal`, once you give it the line's
  name: `fn(heard) { signal("north", heard) }`.

## Task 3

- Look up `cheby doc selector::after`. Its function takes no arguments and
  returns the arm's result, here `Quiet`.

## Task 4

- Fold the list of lines into a selector with `list::fold`, starting from
  `selector::new()`. A function's parameter can take a pair apart:
  `fn(arms, (name, wire)) { … }`.
- Look up `cheby doc selector::select_now`.
- A name cannot be bound twice, so do not call a parameter `board` or
  `selector` if a function or a module already has that name.

## Task 5

- Write it with recursion: build the selector from the lines that are still
  alive, add a timer arm, select, and decide what to do from the `Signal`.
- A closed channel's arm is always ready. If you keep a dead line on the
  board, the operator hears `Down` again and again, forever. Use
  `list::filter` to make a board without it.
- When no line is left, the shift is over.
