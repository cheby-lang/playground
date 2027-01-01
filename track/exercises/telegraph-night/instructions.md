# Instructions

It is the night shift at the telegraph office of Upper Fenwick. Words tick in
over the wire, one at a time, from towns all along the line. The word `STOP`
ends a telegram. Somebody has to turn the ticking into telegrams, and the night
clerk would rather sleep, so that somebody is your program.

The wire is a sequence of `Result`s. `Ok(word)` is a word, and `Err(reason)`
means that the wire broke. Nothing comes after that.

The words arrive slowly. Never read further than you have to.

## `telegrams`

Collect the words into telegrams, with a space between the words and without the
`STOP`.

```text
telegrams(SEND SOCKS STOP ALL WELL STOP)
// => a sequence of Ok("SEND SOCKS"), Ok("ALL WELL")
```

- A `STOP` with no word before it ends an empty telegram, `Ok("")`.
- When the wire ends, the words after the last `STOP` are a telegram as well.
- When the wire breaks, the unfinished telegram is lost. The `Err` is the last
  element.

## `numbered`

The office gives every telegram a number. Number the elements of any sequence,
starting at `first`. The sequence may have no end.

```text
numbered(a sequence of "a" and "b", 7)
// => a sequence of (7, "a"), (8, "b")
```

## `urgent`

Return the first `amount` telegrams that start with `URGENT`, in the order they
came, and stop reading after the last of them. If the wire breaks before there
are `amount`, return the `Err`. If it ends first, return the ones there were.

## `longest`

Return the telegram with the most characters. When several are equally long, the
earliest one wins. When there was no telegram at all, return `Ok(None)`, and
when the wire broke, return the `Err`.

## `report`

In the morning the day clerk wants a `Report` with the night's first `amount`
urgent telegrams and its longest telegram. You get the function that reads the
wire: `Ok(Some(word))`, `Ok(None)` at the end, or `Err(reason)`. A word that was
read does not come a second time.
