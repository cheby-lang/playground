# Hints

## Task 1

- Write the pattern as a raw string, so that each `\` and `{` stays as it is.
- `[A-Z]` is one capital letter, and `{2}` after something asks for two of it.
- `\b` is the edge of a word.
- `regex::is_match` is content with a part of the label. Which function needs
  all of it?

## Task 2

- Look up `cheby doc regex::find_all`. What you want of each `Match` is a field.

## Task 3

- `^` holds the pattern to the start of the line, and `[^,]` is any character
  but a comma.
- Put the hour, the minute and the name into groups. Read them with
  `regex::named`, or match on the list in `m.groups`.
- A group is text. `int::parse` reads "05" as 5.

## Task 4

- Put the day, the month and the year into groups, and look up
  `cheby doc regex::replace_template`.

## Task 5

- The new text depends on the old one, so a template is not enough. Look up
  `cheby doc regex::replace_with`.
- Dividing two `Int`s with `/` already drops the rest.

## Task 6

- `regex::literal` panics when a pattern is wrong. Which function returns a
  `Result`?
- An error of `std::regex` can be interpolated into a string.
