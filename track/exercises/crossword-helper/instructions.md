# Crossword Helper

Every Thursday afternoon the back room of the Elmbridge library belongs to
the Word Games Club. Its founder, Otto, is ninety-one, does the newspaper
crossword in ink, and has never lost at letter tiles. This year the club
has a new member who brought a laptop, and Otto has challenged her to
write a helper that is as quick as he is. That helper is yours to write,
in `src/puzzle.cheby`.

Words in the club's word lists are in lower case. Letters elsewhere may be
in either case, and case never matters.

## Filling a gap

A crossword gap is written as a **pattern**: one character for each
square, either a letter that is already filled in or `?` for an empty
square. `c?t` is a word of three letters that starts with `c` and ends
with `t`.

Write `fits`, which tells whether a word fits a pattern: it has as many
letters as the pattern has squares, and each filled-in square holds the
word's letter at that place.

Write `candidates`, which returns the words of a word list that fit a
pattern, in alphabetical order, each once.

```cheby
assert puzzle::fits("c?t", "cat")
assert puzzle::fits("C?T", "cut")
assert !puzzle::fits("c?t", "cast")
assert puzzle::candidates("?o?", ["dog", "cat", "god", "dog", "fox"]) == ["dog", "fox", "god"]
```

## Anagrams

Two words are **anagrams** when one is the other with its letters in a
different order, like `listen` and `silent`. A word is not an anagram of
itself.

Write `signature`, which returns the letters of a word in lower case and
in alphabetical order. Two words are anagrams exactly when they are
different words with the same signature. Then write `are_anagrams`, which
tells whether two words are anagrams.

```cheby
assert puzzle::signature("Listen") == "eilnst"
assert puzzle::are_anagrams("listen", "Silent")
assert !puzzle::are_anagrams("listen", "listen")
```

## Anagram groups

Write `anagram_groups`, which finds the groups of words in a word list
that are all anagrams of each other. Each group has at least two different
words, in alphabetical order, and the groups are in the alphabetical order
of their first words. A word that comes twice in the list counts once.

```cheby
let words = ["stone", "cat", "listen", "notes", "act", "silent", "dog"]
let groups = puzzle::anagram_groups(words)
assert groups == [["act", "cat"], ["listen", "silent"], ["notes", "stone"]]
```

## Letter tiles

In the tile game each player holds a few letter tiles, written as a
string such as `"TSENLIA"`. Write `can_spell`, which tells whether a word
can be laid with the tiles. Each tile can be used at most once.

```cheby
assert puzzle::can_spell("TSENLIA", "silent")
assert !puzzle::can_spell("TSENLIA", "sell")
```

## Scores

Each letter is worth some points, given as a map from the letter, in lower
case, to its points. Write `score`, the sum of the points of a word's
letters. A letter that is not in the map is worth nothing.

Then write `best_word`, which returns the word of a word list that can be
laid with the tiles and scores the most, together with its score. Of words
with the same score, it returns the first in alphabetical order. When no
word can be laid, there is no best word.

```cheby
let points = map::from_list([
  ("a", 1),
  ("e", 1),
  ("i", 1),
  ("l", 2),
  ("n", 1),
  ("s", 1),
  ("t", 1),
])
assert puzzle::score("silent", points) == 7
let best = puzzle::best_word("TSENLIA", ["silent", "tail", "sell", "entails"], points)
assert best == Some(("entails", 8))
```
