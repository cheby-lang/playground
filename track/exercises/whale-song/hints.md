# Hints

## Task 1

- Use `seq::unfold`. The state is the volume of the next sound.
- When the state is 0, the sequence ends.

## Task 2

- The lesson names a function that does exactly this.

## Task 3

- Each element is a `Result`. Look up `cheby doc seq::try_fold`.
- `result::try` takes the volume out of an `Ok` and passes an `Err` on.

## Task 4

- `seq::find` stops at the first match. What should count as a match: only a
  loud note, or something else too?
- `seq::find` gives an `Option` of a `Result`, and you return a `Result` of an
  `Option`. A `case` with three arms turns one into the other.

## Task 5

- `channel::receive` returns `Ok(note)` or `Err(Nil)`. `seq::unfold` wants
  `Some` or `None`. There is no state to keep, so `Nil` can be the state.
- As it stands, two users of the sequence would share the notes between them.
  Which function makes a sequence keep what it has computed?

## Task 6

- The second voice is the song without its first `delay` notes. Look up
  `cheby doc seq::drop`, and use `seq::zip` to pair the voices.
- Both voices use the same song. Make sure that the song remembers its notes
  before you use it twice.
- `seq::to_list` would compute each note once too, but it never returns for a
  song without end.
