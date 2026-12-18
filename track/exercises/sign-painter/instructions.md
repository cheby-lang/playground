# Sign Painter

Mabel Thistlewood has painted every sign in the village of Lower
Puddingham for forty years: the bakery's, the pub's, the one at the ford
that says the water is deeper than it looks. Orders reach her on scraps of
paper, in all sorts of handwriting, and her nephew types them up for her
before she paints. You write the helpers that turn the typed orders into
signs, in `src/signs.cheby`.

## 1. Tidy the text

The typed orders come with stray spaces, tabs and line breaks. Write
`tidy`, which removes the whitespace at both ends and replaces every run
of whitespace between words with a single space.

```cheby
assert signs::tidy("  Ye Olde\t  Tea   Shoppe \n") == "Ye Olde Tea Shoppe"
```

## 2. Title case

Mabel paints names in title case. Write `title_case`, which tidies the
text, and then writes the first letter of every word in upper case and the
rest of the word in lower case.

```cheby
assert signs::title_case("the  OLD mill") == "The Old Mill"
```

## 3. Count the letters

Mabel charges by the letter, and a space costs nothing. Write
`letter_count`, which returns the number of characters that are not
whitespace. Count characters as a reader sees them: an accented letter is
one letter, and so is an emoji, however it is written.

```cheby
assert signs::letter_count("Tea Room") == 7
assert signs::letter_count("Cafe\u{301} ☕") == 5
```

## 4. Centre a line

Write `centered`, which pads a line with spaces on both sides so that it
is the given number of code points wide, with the text in the middle. When
the spaces cannot be shared out evenly, the extra one goes on the right. A
line that is already wide enough stays as it is.

```cheby
assert signs::centered("INN", 7) == "  INN  "
assert signs::centered("INN", 6) == " INN  "
```

## 5. Frame a sign

A sign has a frame. Write `framed`, which takes the lines of a sign and
returns the whole painted sign as one string, with a line break between
its rows. The inside of the frame is two code points wider than the
longest line:

- the top and the bottom rows are `+`, as many `-` as the inside is wide,
  and `+`,
- each line of text is `| `, the line centred to the width of the longest
  line, and ` |`.

```cheby
let sign = signs::framed(["THE", "OLD MILL"])
let expected = "+----------+\n|   THE    |\n| OLD MILL |\n+----------+"
assert sign == expected
```

## 6. Spell it out

Mabel will not paint abbreviations. Write `expand`, which writes `St.` as
`Street`, `Rd.` as `Road`, and `&` as `and`, wherever they come.

```cheby
assert signs::expand("Mill Rd. & Church St.") == "Mill Road and Church Street"
```

## 7. Read a signpost order

A signpost has an arm for each place, with the distance to it. An order
for a signpost comes as lines such as `Bakery -> 250m`: a place, an arrow
`->`, and the distance as a whole number of metres followed by `m`. Spaces
around the place and the distance do not matter.

Write `parse_signpost`, which returns the arms as pairs of a place and a
distance, in the order of the lines. It skips every line that does not
follow the form: a blank line, a line with no arrow, a line with no place
before the arrow, or a line whose distance is not a whole number followed
by `m`.

```cheby
let order = "Bakery -> 250m\n\n  Ford->1200m\nsomewhere -> far"
assert signs::parse_signpost(order) == [("Bakery", 250), ("Ford", 1200)]
```
