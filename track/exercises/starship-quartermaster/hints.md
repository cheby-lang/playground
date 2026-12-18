# Hints

## General

- `string::words` splits a line at whitespace. A `case` on the list of
  words, with patterns such as `[command, amount, ..item]`, takes it apart.
- `int::parse` reads the amount. A `case` on the command word in lower
  case picks the command.
- `map::upsert`, `map::insert` and `map::remove` change the stores. The
  rules are the same as in Dragon Hoard.
- `list::enumerate` numbers the lines from 0, and `list::try_fold` stops
  at the first `Err`.
- `result::map_error` adds the line number to a message.
- A map's own order changes from run to run. `map::to_sorted_list` gives
  the items in alphabetical order, and `list::try_fold` over them stops at
  the first unknown item.
- `string::pad_end` and `string::pad_start` pad with any string, dots
  included.
