# Hints

## General

- `int::max` keeps the speed at 1 or more, and `duration::milliseconds` makes the
  leg's time.
- Thread the generator through the legs with `list::fold` over a pair of the
  time so far and the current generator.
- `random::split` returns a pair: the new generator first, then the rest. A
  recursive helper that takes the rest and the number of boats still to equip
  builds the list.
- `list::zip` pairs each boat with its generator.
- In the race, spawn one fiber per boat before the committee starts to receive.
  Each fiber sends a pair of the boat's name and its time.
- The committee knows that every boat is in when the channel closes. That
  happens once every boat's fiber has ended, if the body itself no longer holds
  a `Sender`.
- `list::sort_with` ranks the results. Compare the times with
  `duration::compare`, and when they are `Equal`, the names with
  `string::compare`.
- `duration::scale(best, 2)` is twice the winning time. "More than twice" means
  that `duration::compare` says `Greater`.
- `log::field("time", duration::show(best))` makes the time field.
