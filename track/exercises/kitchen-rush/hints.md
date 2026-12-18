# Hints

## General

- `list::find` looks a dish up in the menu, and a function's parameter can
  take a pair apart: `fn((name, _)) { … }`.
- A cook takes the dish's time with `time::sleep`.
- Use two channels: the rail carries tickets from the waiter to the cooks, and
  the pass carries what the cooks made, `Result<Bowl, String>` together with
  the ticket's number, back to the kitchen.
- Every cook receives from the same rail. A cook's fiber is a recursive
  function that receives, cooks, sends, and calls itself, until `receive`
  says `Err(Nil)`.
- The waiter is a fiber too: `channel::send_all` puts the tickets on the rail.
  When it returns, its `Sender` is gone and the rail closes once it is empty.
- The pass closes when the last cook has gone home, as long as no other code
  still holds a `Sender` of it. Then `channel::to_list` returns everything.
- `list::sort_with` and `int::compare` sort the bowls by ticket number.
- For closing time, compute the deadline once, with `instant::add` and
  `time::monotonic()`. Take from the pass with a selector that also has a
  `selector::after` arm for `time::until(deadline)`.
- `fiber::cancel(scope)` sends the cooks and the waiter home, so that the scope
  can return.
- The tests run the kitchen in simulated time, where sleeping takes no real
  time and the clock is exact.
