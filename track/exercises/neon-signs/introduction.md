# Strings

Text in Cheby is a `String`. This lesson shows how to write strings, how to
put values into them, and how to change them with the module `std::string`.

## String literals

A string literal is text between double quotes:

```cheby
const shop: String = "Lumen & Co."

test "a string is text in quotes" {
  assert shop == "Lumen & Co."
  assert shop != "lumen & co."
}
```

`==` and `!=` compare two strings letter by letter, and upper case and lower
case count as different letters.

Some characters cannot be typed directly between the quotes. A backslash
starts an **escape** that stands for one of them:

| Escape     | Stands for                   |
| ---------- | ---------------------------- |
| `\n`       | a line break                 |
| `\t`       | a tab                        |
| `\r`       | a carriage return            |
| `\"`       | a double quote               |
| `\\`       | a backslash                  |
| `\{`       | a `{` that is not a hole     |
| `\u{2728}` | the character with that code |

These are all the escapes there are. Any other one, such as `\q`, is an
error. Holes come later in this lesson.

A string may also go over several lines. The line breaks become part of the
text:

```cheby
const poem: String = "neon hums
the sea answers"

test "a line break inside the quotes" {
  assert poem == "neon hums\nthe sea answers"
}
```

A **raw string**, `r"…"`, has no escapes at all, which is handy for text
full of backslashes: `r"C:\signs\new"` is exactly what it shows.

## Joining strings

`+` joins two strings into a new one:

```cheby
fn full_name(first: String, last: String) -> String {
  first + " " + last
}

test "joining with +" {
  assert full_name("Rosa", "Vane") == "Rosa Vane"
}
```

## Holes in a string

A pair of braces in a string is a hole that shows the value of a name.
This is called **interpolation**:

```cheby
fn label(item: String, price: Int) -> String {
  "{item} costs {price} coins"
}

test "values in holes" {
  assert label("STAR", 12) == "STAR costs 12 coins"
}
```

A hole holds a **name** only, optionally followed by fields, such as
`{sign.width}`, which a later lesson shows. It cannot hold a calculation or a
call. Give the value a name with `let` first:

```cheby
fn twice(price: Int) -> String {
  let double = price * 2
  "two cost {double}"
}

test "name first, then the hole" {
  assert twice(5) == "two cost 10"
}
```

Writing `"{price * 2}"` instead is a compile error that says so:

```text
error[E0012]: unexpected `*` in string interpolation
  = help: an interpolation holds a name, optionally with fields and `:?`,
          such as `{user.name}`; bind other values to a name first
```

A hole that ends in `:?` shows the value as a programmer would write it, its
_debug text_. For a string, that adds the quotes and the escapes back:

```cheby
fn debug_of(word: String) -> String {
  "{word:?}"
}

test "debug text keeps the quotes" {
  assert debug_of("hi") == "\"hi\""
  assert debug_of("a\nb") == "\"a\\nb\""
}
```

`:?` is a good friend when you look for a bug: `"{word:?}"` shows at once
whether a string has a space at its end.

## The module `std::string`

Cheby has no methods: you never write `text.length()`. The functions that
work on strings live in the module `std::string`, and you call them with the
string as an argument:

```cheby
import std::string

test "a few functions of std::string" {
  assert string::length("glow") == 4
  assert string::uppercase("glow") == "GLOW"
  assert string::lowercase("GLOW") == "glow"
  assert string::trim("  glow  ") == "glow"
  assert string::repeat("ab", 3) == "ababab"
  assert string::contains("moonlight", "light")
  assert string::starts_with("moonlight", "moon")
  assert string::replace("a-b-c", "-", "+") == "a+b+c"
  assert string::reverse("star") == "rats"
}
```

A string never changes. `string::uppercase(word)` gives a new string and
leaves `word` as it was.

`string::length` counts characters (Unicode code points), not bytes, so
`string::length("café")` is `4`. There is no indexing such as `word[0]`:
use the functions of the module instead.

The command `cheby doc std::string` lists every function of the module with
one sentence each, and `cheby doc string::pad_start` shows one of them.

## Summary

- A `String` is written in double quotes and may span several lines.
- Escapes such as `\n`, `\"` and `\\` stand for characters that cannot be
  typed directly. `r"…"` is a raw string without escapes.
- `+` joins strings.
- `"{name}"` shows a value inside a string. A hole holds a name and its
  fields only, so bind calculations with `let` first.
- `"{name:?}"` shows the debug text, which keeps the quotes of a string.
- `std::string` has the functions on strings: `length`, `uppercase`,
  `trim`, `repeat`, `replace` and many more.
