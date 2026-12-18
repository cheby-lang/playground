# Hints

## General

- Inside a generic function, call an interface's function through the interface:
  `Act::length(a)`, and `Show::show(a)` or `"{a}"` for the text.
- `cheby doc std::ops` lists the operator interfaces.

## Task 1

- Take the seconds out with `let Span(total) = span`.
- `/ 60` gives the minutes and `% 60` the seconds. `cheby doc string::pad_start` adds the
  leading zero.

## Task 2

- `cheby doc int::compare` compares two `Int`s and gives an `Order`.

## Task 3

- A `case` on the number picks between `flip` and `flips`.
- `span::from_seconds` and `span::from_minutes` build the lengths.

## Task 4

- `list::map(acts, Act::length)` gives the lengths, and `cheby doc list::sum` adds them,
  because `Span` satisfies `ops::Add` now.
- For `headliner`, fold over the acts, keeping the best so far in an `Option`. Replace it
  only when an act is strictly more thrilling.

## Task 5

- `cheby doc list::enumerate` numbers the acts from 0.
- Interpolate the act itself with `{a}`: `dyn Act` satisfies `Show`, because `Act` embeds it.
- `total_length` from task 4 works on a `List<dyn Act>`, and `<=` works on spans.
