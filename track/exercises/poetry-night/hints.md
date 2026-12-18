# Hints

## General

- `string::words` splits at whitespace. Strip each piece with a small
  recursive function: `string::first` and `string::last` look at the
  ends, `string::drop_start` and `string::drop_end` take one character
  off, and `string::contains` on a string of the marks tells whether a
  character is one of them.
- A constant can hold the marks: `const marks: String = "…"`. Write a
  `"` inside a string as `\"`.
- `set::from_list` counts the different words, and `map::frequencies`
  counts how often each comes.
- `list::sort_with` with `order::then` sorts by count and then by word.
- `string::grapheme_length` counts characters as a reader sees them. A
  fold that replaces the line it keeps only when it finds a strictly
  longer one keeps the first of the longest.
- `list::split_when` cuts a list at its separators and drops the empty
  runs.
- For the rhyme scheme, fold over the lines and carry the lines seen so far
  with their letters, and the number of letters used. The letter of
  number `n` is `string::slice("ABCDEFGHIJKLMNOPQRSTUVWXYZ", n, n + 1)`.
