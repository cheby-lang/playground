# String processing

Programs spend a surprising share of their time cutting text apart,
cleaning it and putting it back together. The module `std::string` has
the tools for that. This lesson goes through them by job: measuring,
splitting and joining, cleaning, searching, cutting, replacing and
padding.

## What a string is made of

A `String` is a piece of Unicode text, and like every value it never
changes: each function below returns a new string.

Unicode text is a sequence of **code points**, the numbered characters of
the Unicode standard. Most of the time one code point is one letter, but
not always. An accented letter can be written as a plain letter followed
by a combining accent: two code points that show as one letter. Many
emoji are several code points joined together. What a reader sees as one
character is a **grapheme**.

`string::length` counts code points, and `string::grapheme_length` counts
graphemes:

```cheby
let word = "cafe\u{301}"
assert string::length(word) == 5
assert string::grapheme_length(word) == 4
assert string::length("👍🏽") == 2
assert string::grapheme_length("👍🏽") == 1
```

(`\u{301}` in a string literal is the code point U+0301, the combining
acute accent.) For plain English text the two counts are the same. When
you count what a person would call letters, count graphemes.

Every other position and length in `std::string` is in code points.

## Splitting and joining

`string::split` cuts a string at every separator, and `string::join` glues
a list of strings together with a separator between them:

```cheby
let parts = string::split("red,green,,blue", ",")
assert parts == ["red", "green", "", "blue"]
assert string::join(["red", "green"], " and ") == "red and green"
```

Note the empty string between the two commas: `split` keeps empty parts.
Three more functions split in the common ways:

```cheby
assert string::words("  the quick\tbrown fox ") == ["the", "quick", "brown", "fox"]
assert string::lines("first\nsecond\n") == ["first", "second"]
assert string::to_graphemes("ok👍🏽") == ["o", "k", "👍🏽"]
```

`string::words` splits at every run of whitespace and keeps no empty parts.
`string::lines` splits at line breaks. `string::to_graphemes` gives each
grapheme as a string of its own.

`string::split_once` cuts at the first separator only, and tells you when
there is none:

```cheby
assert string::split_once("key=value=more", "=") == Some(("key", "value=more"))
assert string::split_once("no separator", "=") == None
```

To build a string, interpolate names into a literal, add strings with `+`,
or repeat one:

```cheby
let name = "Ada"
assert "Hello, {name}!" == "Hello, " + name + "!"
assert string::repeat("ab", 3) == "ababab"
```

## Cleaning

```cheby
assert string::trim("  hello \n") == "hello"
assert string::trim_start("  hello ") == "hello "
assert string::trim_end("  hello ") == "  hello"
assert string::uppercase("Hello") == "HELLO"
assert string::lowercase("Hello") == "hello"
assert string::remove_prefix("Mr. Smith", "Mr. ") == "Smith"
assert string::remove_suffix("250m", "m") == "250"
assert string::remove_suffix("250", "m") == "250"
```

`trim` removes every kind of whitespace, spaces, tabs and line breaks
included. `remove_prefix` and `remove_suffix` leave the string alone when
the prefix or suffix is not there.

## Searching

```cheby
let title = "The Lighthouse Keeper"
assert string::contains(title, "house")
assert string::starts_with(title, "The ")
assert string::ends_with(title, "Keeper")
assert string::first(title) == Some("T")
assert string::last("") == None
```

`first` and `last` return the first and the last code point as an
`Option`, because an empty string has neither.

## Cutting

`string::slice(text, start, end)` takes the code points from `start` up to,
but not including, `end`, as `list::range` counts. `string::drop_start`
and `string::drop_end` leave out code points at one end:

```cheby
assert string::slice("lighthouse", 5, 10) == "house"
assert string::drop_start("lighthouse", 5) == "house"
assert string::drop_end("lighthouse", 5) == "light"
```

## Replacing

`string::replace` replaces every occurrence of a piece of text:

```cheby
assert string::replace("a-b-c", "-", " + ") == "a + b + c"
```

## Padding

`string::pad_start` and `string::pad_end` add copies of a padding string
until the text is a given number of code points long. Text that is already
long enough stays as it is:

```cheby
assert string::pad_start("42", 5, "0") == "00042"
assert string::pad_end("Name", 8, ".") == "Name...."
assert string::pad_start("too long", 3, " ") == "too long"
```

## Numbers in text

Text that people type holds numbers as digits. `int::parse` reads them, and
returns a `Result`, because the text may not be a number at all:

```cheby
assert int::parse("250") == Ok(250)
assert int::parse("-7") == Ok(-7)
assert int::parse("2.5") == Err(Nil)
assert int::parse(" 250") == Err(Nil)
```

`int::parse` accepts no spaces, so trim the text first. In the other
direction, a number becomes text through interpolation, `"{n}"`, or
`int::show(n)`.

## Summary

- `string::length` counts code points, `string::grapheme_length` counts
  what a reader sees as characters.
- `split`, `split_once`, `words`, `lines` and `to_graphemes` cut text
  apart; `join`, `repeat`, `+` and interpolation put it together.
- `trim`, `uppercase`, `lowercase`, `remove_prefix` and `remove_suffix`
  clean text.
- `contains`, `starts_with`, `ends_with`, `first` and `last` search it.
- `slice`, `drop_start` and `drop_end` cut out a part, `replace` swaps
  every occurrence, `pad_start` and `pad_end` pad to a width.
- `int::parse` reads a number and returns a `Result`.
