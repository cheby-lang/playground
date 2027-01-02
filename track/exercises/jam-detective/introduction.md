# Regular expressions

`string::contains` finds a text that you know. But what if you know only what it
looks like: a time, a date, a word that starts with a capital letter? A
**regular expression**, or **regex**, is a small pattern that describes such
texts. The module `std::regex` searches with them.

## A first pattern

Most characters in a pattern stand for themselves. Others have a meaning: `\d`
is any digit, and a `+` asks for one or more of what comes before it.

```cheby
import std::regex

const room: regex::Regex = regex::literal(r"room \d+")

test "a room with a number" {
  assert regex::is_match("meet me in room 12", room)
  assert !regex::is_match("meet me in the room", room)
}
```

Two things are new here:

- `r"…"` is a **raw string**. In it a `\` and a `{` are plain characters, which a
  pattern needs all the time.
- `regex::literal` **compiles** the pattern into a `regex::Regex`, the form that
  can search. In a constant this happens once, while your program is built, and
  a mistake in the pattern is a compile error.

## The pattern language

One character:

- `.` is any character except a line break.
- `\d` is a digit, `\w` a letter from `A` to `z`, a digit or `_`, and `\s` a
  space, a tab or a line break. `\D`, `\W` and `\S` are the opposites.
- `[abc]` is one of these three, `[a-z]` one of a range, and `[^a-z]` any
  character outside it.
- `\p{L}` is a letter of any language, and `\p{Lu}` a capital one.
- `\.` is a real dot. A `\` takes the meaning away from any sign.

How many:

- `x*` is any number of `x`, `x+` at least one, and `x?` one or none.
- `x{4}` is exactly four, and `x{1,2}` one or two.

Where, and which:

- `^` is the start of the text and `$` its end.
- `\b` is the edge of a word: a letter, a digit or `_` on one side, and none on
  the other.
- `cat|dog` is one or the other, and `(?:cat|dog)s` keeps the choice together.
- `(?i)` at the start makes the pattern ignore upper and lower case.

```cheby
import std::regex

test "some patterns" {
  assert regex::is_match("gray", regex::literal("gr[ae]y"))
  assert regex::is_match("3.50", regex::literal(r"^\d+\.\d{2}$"))
  assert regex::is_match("Hot DOGS", regex::literal(r"(?i)\b(?:cat|dog)s\b"))
  assert !regex::is_match("hotdogs", regex::literal(r"\bdogs\b"))
}
```

## Finding

`regex::is_match` says whether the pattern matches somewhere in the text.
`regex::find` gives the first match, `regex::find_all` gives all of them, and
`regex::match_whole` matches only when the whole text fits the pattern.

A match is a record. Its `text` is what was found, and `start` and `end` are its
positions in code points, as `string::slice` takes them.

```cheby
import std::list
import std::regex

const number: regex::Regex = regex::literal(r"\d+")

test "find the numbers" {
  let recipe = "2 eggs, 150 g of flour"
  let assert Some(first) = regex::find(recipe, number)
  assert (first.text, first.start, first.end) == ("2", 0, 1)
  assert list::map(regex::find_all(recipe, number), fn(m) { m.text }) == ["2", "150"]
  assert regex::match_whole("150", number) != None
  assert regex::match_whole("150 g", number) == None
}
```

A quantifier takes as much as it can: `\d+` found `150`, not `1`. Put a `?` after
it, as in `".+?"`, and it takes as little as it can.

## Groups

Parentheses make a **group**, a part of the match that you can get on its own.
Give it a name with `(?<name>…)`, and `regex::named` returns it:

```cheby
import std::regex

const price: regex::Regex = regex::literal(r"(?<amount>\d+) (?<coin>[a-z]+)")

test "the parts of a price" {
  let assert Some(m) = regex::find("That is 30 crowns, please", price)
  let assert Some(amount) = regex::named(m, "amount")
  let assert Some(coin) = regex::named(m, "coin")
  assert (amount.text, coin.text) == ("30", "crowns")
}
```

`regex::named` returns an `Option`, because a group may take no part in a match,
such as one side of a `|`. A group is always text. To get a number from it, use
`int::parse`.

Groups without a name work too. The field `groups` has all of them, in the order
of their `(`:

```cheby
import std::regex

test "groups in a list" {
  let assert Some(m) = regex::find("size 20x30", regex::literal(r"(\d+)x(\d+)"))
  let assert [Some(width), Some(height)] = m.groups
  assert (width.text, height.text) == ("20", "30")
}
```

## Replacing and splitting

- `regex::replace` puts the same text in place of every match.
- `regex::replace_template` builds the new text from the groups: `$1` is the
  first group, and `$<name>` the group with that name.
- `regex::replace_with` calls a function with each match, and puts in what it
  returns.
- `regex::split` cuts the text at every match.

```cheby
import std::regex
import std::string

test "new texts from old ones" {
  let spaces = regex::literal(r"\s+")
  assert regex::replace("far   too  wide", spaces, " ") == "far too wide"

  let name = regex::literal(r"(\w+), (\w+)")
  assert regex::replace_template("Lovelace, Ada", name, "$2 $1") == "Ada Lovelace"

  let loud = regex::literal(r"\b\w+!")
  let quiet = regex::replace_with("Stop! You there!", loud, fn(m) { string::lowercase(m.text) })
  assert quiet == "stop! You there!"

  assert regex::split("plum, quince;fig", regex::literal(r"[,;]\s*")) == ["plum", "quince", "fig"]
}
```

## Patterns from outside

`regex::literal` is for the patterns that you write, and it panics when one is
wrong. A pattern that somebody types in may well be wrong. `regex::parse`
returns a `Result`, and its error says what is wrong and where:

```cheby
import std::regex

test "a pattern that somebody typed" {
  let assert Ok(vowel) = regex::parse("[aeiou]")
  assert regex::is_match("jam", vowel)
  let assert Err(error) = regex::parse("jam)")
  assert "{error}" == "`)` without a `(` at 3"
}
```

It is safe to search with such a pattern. In many languages a nasty one can keep
a program busy for hours, but here the time of a search grows only in step with
the length of the text.

When somebody types a plain text to look for, and not a pattern, pass it through
`regex::escape` first, so that a `.` in it is a dot.

## When not to use one

A regex is short to write and slow to read. When `string::split`,
`string::starts_with` or `string::contains` does the job, use that. And a text
whose parts nest, such as JSON or a sum with parentheses, needs a real parser.

## Summary

- Write a pattern as a raw string, and compile it in a constant with
  `regex::literal`.
- `is_match` asks whether, `find` and `find_all` ask where, and `match_whole`
  needs the whole text to fit.
- A `Match` has `text`, `start`, `end` and `groups`, and `regex::named` gets a
  group by its name.
- `replace`, `replace_template` and `replace_with` write a new text, and `split`
  cuts one apart.
- `regex::parse` returns a `Result` for a pattern that comes from outside.
