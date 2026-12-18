# Instructions

It is 1926, and Millbrook has just got its telephone exchange. Every line in
the valley ends at one board, where Mrs. Okafor sits with her headset and
answers whichever line lights up. She cannot listen to one line and ignore the
rest: the mill might be on fire while she waits for the bakery.

In the simulation, each line is a channel that carries what the callers say.
When a line's channel is closed and empty, the line has **gone dead**. What
the operator hears is a `Signal`:

- `Call(line, message)`: a caller on the named line said something,
- `Down(line)`: the named line has gone dead,
- `Quiet`: nothing rang for as long as she was willing to wait.

A `Line` is a pair of a line's name and its channel.

## 1. What was heard

Write `signal`. It takes a line's name and what a receive on that line
returned, and turns it into a `Signal`.

```text
signal("north", Ok("hello?"))
// => Call("north", "hello?")
signal("harbour", Err(Nil))
// => Down("harbour")
```

## 2. Two lines

The first board had two lines, north and south. Write `listen`, which waits
until either of them rings, or goes dead, and returns what was heard. If both
ring at the same moment, either answer is fine.

## 3. A tea break

Mrs. Okafor likes her tea hot. Write `listen_for`, which listens to the two
lines like `listen`, but returns `Quiet` when nothing has happened on either
line within `patience`.

## 4. A glance at the board

The board grew. Before she sits down, Mrs. Okafor glances at the board to see
whether any of its lights are on. Write `ringing`, which takes a list of lines
and, without waiting at all, returns `Some` with the `Signal` of one ringing
line, or `None` when no line rings. A dead line counts as ringing: its light
flickers.

## 5. A whole shift

Write `shift`. It answers calls on all the lines of the board, one at a time,
until every line has gone dead, or until nothing at all has happened for
`patience`. It returns the answered calls, as pairs of the line's name and the
message, in the order she answered them.

Calls on different lines may be answered in any order, but the calls of one
line must keep their order. A dead line stays dead, so take it off the board.
You may assume that no two lines have the same name.

```text
shift([("bakery", bakery), ("school", school)], duration::seconds(5))
// => [("bakery", "two loaves"), ("school", "snow day"), ("bakery", "no, three")]
```
