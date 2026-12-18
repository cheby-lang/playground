# Hints

## General

- Work on letters with `string::to_graphemes` and on case with
  `string::lowercase`.
- `list::zip` pairs the squares of a pattern with the letters of a word,
  and `list::all` checks each pair. Check the lengths first, because
  `zip` stops at the shorter list.
- `list::unique` and `list::sort` put the candidates in order.
- A signature is the sorted letters joined back together.
- For the groups, a map from each signature to its words collects the
  anagrams: `list::fold` with `map::upsert`, or a multimap.
- `map::frequencies` counts the letters of the tiles and of a word. A word
  can be laid when no letter is needed more often than the tiles have it.
- For the best word, keep the words that can be laid. Sort them by score,
  highest first, and by the word itself on a tie, and take the first.
