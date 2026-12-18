# JSON

JSON is the text format of the web: APIs answer in it, configuration files are written in
it, and browsers speak it natively. `std::json` reads and writes it. This lesson shows the
three things you do with JSON: build it, write it, and read it back into your own types.

## A JSON value

`json::Value` holds any JSON document. Its variants are the kinds of JSON value:

| JSON              | `json::Value`                                   |
| ----------------- | ----------------------------------------------- |
| `null`            | `json::Null`                                    |
| `true`            | `json::Bool(True)`                              |
| `42`              | `json::Int(42)`                                 |
| `4.2`             | `json::Float(4.2)`                              |
| `"boo"`           | `json::String("boo")`                           |
| `[1, 2]`          | `json::Array([json::Int(1), json::Int(2)])`     |
| `{"name": "Ada"}` | `json::Object([("name", json::String("Ada"))])` |

An object is a list of key and value pairs, in the order you give them, so the text that comes
out is always the same. `json::to_string` writes a value as compact text, and
`json::to_pretty_string` indents it by two spaces:

```cheby
import std::json

test "writing a value" {
  let cat = json::Object([
    ("name", json::String("Biscuit")),
    ("lives", json::Int(9)),
    ("weight", json::Float(4.5)),
    ("owner", json::Null),
  ])
  assert json::to_string(cat) == r#"{"name":"Biscuit","lives":9,"weight":4.5,"owner":null}"#
}
```

The expected text is a **raw string**, `r#"…"#`. In a raw string, `"` and `{` are ordinary
characters, and there is no interpolation, so JSON can be written as it is. In an ordinary
string you would have to write `\"` for every quote and `\{` for every brace.

`json::Int` and `json::Float` stay apart: `1` reads back as an `Int` and `1.0` as a
`Float`. A JSON number beyond ±(2^53 - 1), the limits of an `Int` on every target, is read
as a `Float`.

## Encoding your own types

To write your own data as JSON, give its type an encoding function that builds a
`json::Value`. By convention it is called `to_json`:

```cheby
import std::json

pub type Cat {
  name: String,
  lives: Int,
  owner: Option<String>,
  toys: List<String>,
}

/// Writes a cat as a JSON object.
pub fn to_json(cat: Cat) -> json::Value {
  json::Object([
    ("name", json::String(cat.name)),
    ("lives", json::Int(cat.lives)),
    ("owner", json::nullable(cat.owner, json::String)),
    ("toys", json::array(cat.toys, json::String)),
  ])
}

test "a cat as JSON" {
  let cat = Cat { name: "Biscuit", lives: 9, owner: None, toys: ["mouse"] }
  let text = json::to_string(to_json(cat))
  assert text == r#"{"name":"Biscuit","lives":9,"owner":null,"toys":["mouse"]}"#
}
```

- `json::nullable(option, encode)` writes `null` for `None`, and the encoded value for a
  `Some`.
- `json::array(items, encode)` writes a list, encoding each element.
- The variant constructors are functions too, so `json::String` can be passed as `encode`.

There is a bonus to the name `to_json`. `std::json` declares an interface, `json::ToJson`,
which any type with a `pub fn to_json(Self) -> json::Value` in its module satisfies. Then
`json::list(cats)` encodes a whole list without being told how. The lesson on interfaces
explains how that works. One consequence: a module can have only one function called
`to_json`, so the encoders of other types in the same module need other names.

## Reading text

`json::parse_value` reads any JSON text into a `json::Value`, and you can take it apart with
`case`, like any other variant:

```cheby
import std::json
import std::list

/// The number of keys at the top of an object, or 0 for any other value.
fn key_count(text: String) -> Int {
  case json::parse_value(text) {
    Ok(json::Object(pairs)) => list::length(pairs)
    Ok(_) => 0
    Err(_) => 0
  }
}

test "counting keys" {
  assert key_count(r#"{"a": 1, "b": [true]}"#) == 2
  assert key_count("[1, 2, 3]") == 0
  assert key_count(r#"{oops"#) == 0
}
```

That is fine for exploring a document of unknown shape. But usually you know the shape, and
you want your own types back, with every mistake in the text reported. That is the job of
**decoders**.

## Decoders

A `decode::Decoder<T>` from `std::json::decode` describes how to turn JSON into a `T`.
`json::parse(text, decoder)` parses the text and runs the decoder.

The simplest decoders read one kind of value: `decode::string()`, `decode::int()`,
`decode::float()` and `decode::bool()`. `decode::list(d)` reads an array of whatever `d`
reads, and `decode::optional(d)` reads `null` as `None`:

```cheby
import std::json
import std::json::decode

test "simple decoders" {
  assert json::parse("[1, 2, 3]", decode::list(decode::int())) == Ok([1, 2, 3])
  assert json::parse("null", decode::optional(decode::string())) == Ok(None)
  assert json::parse("4", decode::float()) == Ok(4.0)
}
```

An object is read one field at a time with `decode::field`. Its last argument is a function
that receives the field's value and returns the decoder for the rest. So you write the call
with `use`, and the lines after it can use the value. `decode::success` ends the chain with
the finished value:

```cheby
import std::json
import std::json::decode

pub type Cat {
  name: String,
  lives: Int,
  owner: Option<String>,
  toys: List<String>,
}

/// Reads a cat. `owner` may be `null` or missing, and `toys` may be missing.
pub fn decoder() -> decode::Decoder<Cat> {
  use name <- decode::field("name", decode::string())
  use lives <- decode::field("lives", decode::int())
  use owner <- decode::optional_field("owner", None, decode::optional(decode::string()))
  use toys <- decode::optional_field("toys", [], decode::list(decode::string()))
  decode::success(Cat { name, lives, owner, toys })
}

test "a cat from JSON" {
  let text = r#"{"name": "Biscuit", "lives": 9}"#
  let expected = Cat { name: "Biscuit", lives: 9, owner: None, toys: [] }
  assert json::parse(text, decoder()) == Ok(expected)
}
```

`decode::optional_field(name, default, d)` gives `default` when the key is missing. Combined
with `decode::optional`, it accepts a missing key and a `null` alike.

## When the text is wrong

When it fails, `json::parse` returns `Err` with a `json::Error`. `json::Syntax(position)`
means the text is not JSON at all. `json::Decode(errors)` lists every value that did not
fit, each a `decode::Error` with what was `expected`, what kind of value was `found`, and
the `path` of keys and indexes that leads to it. A decoder does not stop at the first
problem, so one run reports them all.

```cheby
import std::json
import std::json::decode

test "decode errors have paths" {
  let text = r#"[{"lives": 9}, {"lives": "nine"}]"#
  let lives = decode::list(decode::field("lives", decode::int(), decode::success))
  let problem = decode::Error { expected: "Int", found: "String", path: ["1", "lives"] }
  assert json::parse(text, lives) == Err(json::Decode([problem]))
  let assert Err(error) = json::parse(text, lives)
  assert json::show(error) == "unexpected JSON: expected Int, found String at 1.lives"
  let assert Err(json::Syntax(_)) = json::parse("[1, 2", lives)
}
```

`json::show` writes an error as one line of text for a person.

## Decoding a choice

A variant with several shapes is usually written in JSON as an object with a tag, such as
`{"kind": "circle", "radius": 2.0}`. Decode the tag first, then choose the decoder for the
rest with a `case`. `decode::failure(placeholder, expected)` reports a tag you do not know:

```cheby
import std::json
import std::json::decode

pub type Shape {
  Circle(Float),
  Square(Float),
}

pub fn shape_decoder() -> decode::Decoder<Shape> {
  use kind <- decode::field("kind", decode::string())
  case kind {
    "circle" => decode::field("radius", decode::float(), fn(r) { decode::success(Circle(r)) })
    "square" => decode::field("side", decode::float(), fn(s) { decode::success(Square(s)) })
    _ => decode::failure(Circle(0.0), "Shape")
  }
}

test "a tagged object" {
  let text = r#"{"kind": "square", "side": 3}"#
  assert json::parse(text, shape_decoder()) == Ok(Square(3.0))
  let problem = decode::Error { expected: "Shape", found: "Object", path: [] }
  assert json::parse(r#"{"kind": "blob"}"#, shape_decoder()) == Err(json::Decode([problem]))
}
```

The placeholder is never returned as a result. It only lets decoding carry on, so that later
problems are reported too.

`decode::then(d, next)` does the same as `field` for the whole value rather than one key,
`decode::map(d, f)` changes what a decoder gives, and `decode::one_of` tries several
decoders in turn. `cheby doc std::json::decode` lists them all.

## Summary

- `json::Value` holds any JSON document. Build it with its variants, write it with
  `json::to_string` or `json::to_pretty_string`, and read it with `json::parse_value`.
- Raw strings, `r#"…"#`, hold JSON text without escapes or interpolation.
- An encoding function, by convention `to_json`, turns your type into a `json::Value`, with
  helpers such as `json::nullable` and `json::array`.
- A `decode::Decoder<T>` turns JSON into a `T`. Chain `decode::field` with `use`, and end
  with `decode::success`.
- `decode::optional_field` and `decode::optional` handle missing keys and `null`.
- `json::parse` reports every mismatch with its path, and `json::show` writes the error
  for a person.
- A tagged object is decoded by reading the tag and choosing a decoder in a `case`.
