# Hints

## General

- `telegrams` is a sequence made from another sequence. Look up
  `cheby doc seq::unfold` and `cheby doc seq::next`, and let the rest of the wire
  be the state.
- A helper that calls itself can collect words until it meets `STOP`. Collect
  them in a list, and remember which end you add to.
- `seq::iterate` counts without end, and `seq::zip` stops with the shorter
  sequence.
- In `urgent`, an `Err` must not be filtered out. Once it is kept, `seq::take`
  counts it like any other element, and that is fine: nothing comes after it.
- `seq::try_fold` with `result::try` turns a sequence of `Result`s into one
  `Result`.
- `report` uses the wire twice. Which sequences remember what they have read?
