# JSON

JSON is the text format of the web: APIs answer in it, configuration files are written in
it, and browsers speak it natively. `std::json` reads and writes it. This lesson shows the
three things you do with JSON: write it, look inside a document that you do not know, and
read it back into your own types.

## Writing JSON

A `json::Json` is a finished piece of JSON. Small functions make one from a Cheby value, and
`json::object` and `json::array` put pieces together:

| JSON             | Cheby                                           |
| ---------------- | ----------------------------------------------- |
| `null`           | `json::null()`                                  |
| `true`           | `json::bool(True)`                              |
| `42`             | `json::int(42)`                                 |
| `4.2`            | `json::float(4.2)`                              |
| `"boo"`          | `json::string("boo")`                           |
| `[1,2]`          | `json::array([1, 2], json::int)`                |
| `{"name":"Ada"}` | `json::object([("name", json::string("Ada"))])` |

An object is a list of key and value pairs, in the order you give them, so the text that comes
out is always the same. `json::to_string` gives the text, with no spaces, and
`json::to_pretty_string` indents it by two spaces:

```cheby
import std::json

test "writing an object" {
  let cat = json::object([
    ("name", json::string("Biscuit")),
    ("lives", json::int(9)),
    ("weight", json::float(4.5)),
    ("owner", json::null()),
  ])
  assert json::to_string(cat) == r#"{"name":"Biscuit","lives":9,"weight":4.5,"owner":null}"#
}
```

The expected text is a **raw string**, `r#"…"#`. In a raw string, `"` and `{` are ordinary
characters, and there is no interpolation, so JSON can be written as it is. In an ordinary
string you would have to write `\"` for every quote and `\{` for every brace.

## Encoding your own types

To write your own data as JSON, give its type an encoding function that returns a
`json::Json`. By convention it is called `to_json`:

```cheby
import std::json

pub type Cat {
  name: String,
  lives: Int,
  owner: Option<String>,
  toys: List<String>,
}

/// Writes a cat as a JSON object.
pub fn to_json(cat: Cat) -> json::Json {
  json::object([
    ("name", json::string(cat.name)),
    ("lives", json::int(cat.lives)),
    ("owner", json::nullable(cat.owner, json::string)),
    ("toys", json::array(cat.toys, json::string)),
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
- `json::array(items, encode)` writes a list, encoding each element with `encode`, which can
  be a function of `std::json` or one of yours.

There is a bonus to the name `to_json`. `std::json` declares an interface, `json::ToJson`,
which any type satisfies whose module has a `pub` function `to_json` from the type to
`json::Json`. Then `json::list(cats)` encodes a whole list without being told how. The lesson
on interfaces explains how that works. One consequence: a module can have only one function
called `to_json`, so the encoders of other types in the same module need other names.

## Reading text

`json::parse_value` reads any JSON text into a `json::Value`, which holds a document of any
shape. It is a variant type, and you can take it apart with `case`, like any other:

| JSON              | `json::Value`                                   |
| ----------------- | ----------------------------------------------- |
| `null`            | `json::Null`                                    |
| `true`            | `json::Bool(True)`                              |
| `42`              | `json::Int(42)`                                 |
| `4.2`             | `json::Float(4.2)`                              |
| `"boo"`           | `json::String("boo")`                           |
| `[1, 2]`          | `json::Array([json::Int(1), json::Int(2)])`     |
| `{"name": "Ada"}` | `json::Object([("name", json::String("Ada"))])` |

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

`json::Int` and `json::Float` stay apart: `1` is read as an `Int` and `1.0` as a `Float`. A
number beyond ±(2^53 - 1), the limits of an `Int` on every target, is read as a `Float`.

Mind the capitals: `json::int(9)` writes JSON, and `json::Int(9)` is a part of a document that
was read.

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

An object is read with `decode::object1` to `decode::object8`, named after the number of fields.
The first argument is a function that builds your value, and each argument after it is a
`decode::field`, a key with the decoder of its value. The function gets the values in the order
of the fields:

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
  decode::object4(
    fn(name, lives, owner, toys) { Cat { name, lives, owner, toys } },
    decode::field("name", decode::string()),
    decode::field("lives", decode::int()),
    decode::optional_field("owner", None, decode::optional(decode::string())),
    decode::optional_field("toys", [], decode::list(decode::string())),
  )
}

test "a cat from JSON" {
  let text = r#"{"name": "Biscuit", "lives": 9}"#
  let expected = Cat { name: "Biscuit", lives: 9, owner: None, toys: [] }
  assert json::parse(text, decoder()) == Ok(expected)
}
```

The keys may stand in the text in any order, and a key that no field names is skipped.

`decode::optional_field(name, default, d)` gives `default` when the key is missing. Combined
with `decode::optional`, it accepts a missing key and a `null` alike.

When you need only one key, `decode::at(["name"], d)` reads it and leaves the rest alone. The
list is a path, so `decode::at(["owner", "name"], d)` reaches into an object in an object.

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
  let lives = decode::list(decode::at(["lives"], decode::int()))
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
rest. `decode::then(d, next)` runs `d` and gives its result to `next`, which returns the decoder
to use on the same value. Written with `use`, the lines after it are `next`.
`decode::failure(placeholder, expected)` reports a tag you do not know:

```cheby
import std::json
import std::json::decode

pub type Shape {
  Circle(Float),
  Square(Float),
  Dot,
}

pub fn shape_decoder() -> decode::Decoder<Shape> {
  use kind <- decode::then(decode::at(["kind"], decode::string()))
  case kind {
    "circle" => decode::object1(Circle, decode::field("radius", decode::float()))
    "square" => decode::object1(Square, decode::field("side", decode::float()))
    "dot" => decode::success(Dot)
    _ => decode::failure(Dot, "Shape")
  }
}

test "a tagged object" {
  let text = r#"{"kind": "square", "side": 3}"#
  assert json::parse(text, shape_decoder()) == Ok(Square(3.0))
  let problem = decode::Error { expected: "Shape", found: "Object", path: [] }
  assert json::parse(r#"{"kind": "blob"}"#, shape_decoder()) == Err(json::Decode([problem]))
}
```

`decode::success(value)` reads nothing and gives `value`, which is all that a `Dot` needs. A
constructor such as `Circle` is a function, so it can build the value by itself.

The placeholder is never returned as a result. It only lets decoding carry on, so that later
problems are reported too.

`decode::map(d, f)` changes what a decoder gives, and `decode::one_of` tries several decoders in
turn. `cheby doc std::json::decode` lists them all.

## Summary

- `json::object`, `json::array`, `json::string` and the rest write a `json::Json`, and
  `json::to_string` or `json::to_pretty_string` gives its text.
- Raw strings, `r#"…"#`, hold JSON text without escapes or interpolation.
- An encoding function, by convention `to_json`, writes your type as `json::Json`, with
  helpers such as `json::nullable` and `json::array`.
- `json::parse_value` reads a document of any shape into a `json::Value`, which you take apart
  with `case`.
- A `decode::Decoder<T>` turns JSON into a `T`. `decode::object1` to `decode::object8` read an
  object from its fields.
- `decode::optional_field` and `decode::optional` handle missing keys and `null`.
- `json::parse` reports every mismatch with its path, and `json::show` writes the error
  for a person.
- A tagged object is decoded by reading the tag with `decode::then` and choosing a decoder in
  a `case`.
