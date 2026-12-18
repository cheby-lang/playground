# Hints

## General

- `string::words` splits at whitespace. Strip each piece with a small
  recursive function: `string::first` and `string::last` look at the
  ends, `string::drop_start` and `string::drop_end` take one character
  off, and `string::contains` on a string of the marks tells whether a
  character is one of them.
- A constant can hold the marks: `const marks: String = "…"`. Write a
  `"` inside a string as `\"`.
- `set::from_list` keeps each different word once, and `map::frequencies`
  counts how often each comes.
- `list::sort_with` with `order::then` sorts by count and then by word.
- `string::grapheme_length` counts characters as a reader sees them. To
  keep the first of the longest lines, fold over the lines and replace
  the line you keep only when the next one is strictly longer.
- `list::split_when` cuts a list at its separators and drops the empty
  runs.
- For the rhyme scheme, fold over the lines and carry the lines seen so far
  with their letters, and the number of letters used. Letter number `n`,
  counting from 0, is
  `string::slice("ABCDEFGHIJKLMNOPQRSTUVWXYZ", n, n + 1)`.
