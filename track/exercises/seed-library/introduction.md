# UUIDs and URLs

Two small modules of the standard library solve two everyday problems: giving things names
that never clash, and putting text into web addresses safely.

## UUIDs

A UUID, a universally unique identifier, is a 128-bit number, usually written as 32 hex
digits in five groups:

```text
6ba7b810-9dad-11d1-80b4-00c04fd430c8
```

There are so many possible UUIDs that two made independently, on different machines and
without talking to each other, will in practice never be the same. That makes them good
names for database rows, orders, uploads, or anything else that needs an identity before
anyone has counted it.

`std::uuid` has the type `uuid::Uuid` and three ways to make one:

- `uuid::v4()` gives a **random** UUID, version 4. Use it for anything new that just needs
  a fresh identity.
- `uuid::v5(namespace, name)` gives a **name-based** UUID, version 5: it hashes the name
  together with a namespace, which is itself a UUID. The same name in the same namespace
  always gives the same UUID, on every machine, so you can compute an identity instead of
  storing one. `uuid::dns` and `uuid::url` are the standard namespaces for domain names and
  URLs, and you can make your own.
- `uuid::v7()` gives a **time-ordered** UUID, version 7, whose first bits are the current
  time. UUIDs of version 7 sort in the order they were made.

```cheby
import std::uuid

test "name-based UUIDs are always the same" {
  let id = uuid::v5(uuid::dns, "example.com")
  assert uuid::show(id) == "cfbff0d1-9375-5685-968c-48ce8b15ae17"
  assert id == uuid::v5(uuid::dns, "example.com")
  assert id != uuid::v5(uuid::dns, "example.org")
  assert uuid::version(id) == 5
}
```

## Reading and writing UUIDs

`uuid::show`, and `{id}` in a string, write the standard form in lower case.
`uuid::parse` reads four forms, with hex digits in either case: the standard one, the 32
digits without hyphens, the standard one inside braces, and the standard one after
`urn:uuid:`. Anything else is `Err(Nil)`:

```cheby
import std::uuid

test "four ways to write one UUID" {
  let assert Ok(id) = uuid::parse("6ba7b810-9dad-11d1-80b4-00c04fd430c8")
  assert uuid::parse("6BA7B8109DAD11D180B400C04FD430C8") == Ok(id)
  assert uuid::parse(r#"{6ba7b810-9dad-11d1-80b4-00c04fd430c8}"#) == Ok(id)
  assert uuid::parse("urn:uuid:6ba7b810-9dad-11d1-80b4-00c04fd430c8") == Ok(id)
  assert id == uuid::dns
  assert uuid::parse("6ba7b810") == Err(Nil)
}
```

A UUID is also 16 bytes: `uuid::to_bytes` and `uuid::from_bytes` convert between the two.
UUIDs satisfy `Compare`, so `list::sort` sorts them, and `uuid::to_json` and
`uuid::decoder` write and read them as JSON strings. `uuid::nil`, all zeros, and
`uuid::max_value`, all ones, are there for when you need a placeholder.

## Random UUIDs in tests

A random UUID is different on every run, which makes a test that checks one awkward.
`std::random` can replace the random source for a while with a seeded one, which gives the
same numbers every time. `uuid::v4` draws from it like everything else:

```cheby
import std::random
import std::uuid

test "a seeded stream gives the same UUIDs every time" {
  let first = random::with_generator(random::from_seed(7), uuid::v4)
  let again = random::with_generator(random::from_seed(7), uuid::v4)
  assert first == again
  assert uuid::version(first) == 4
}
```

## URLs and percent-encoding

A URL has a fixed grammar: `/` separates the segments of a path, `?` starts a query, `&`
separates its pairs and `=` joins a name to its value. When text you put into a URL contains
one of those characters, or a space, or a letter outside ASCII, it has to be
**percent-encoded**: each such byte becomes `%` and two hex digits. Gluing raw text into a
URL is a classic bug, and sometimes a security hole.

`std::url` encodes the two parts of a URL that programs build from their own text:

```cheby
import std::url

test "encoding a query and a path segment" {
  let query = url::encode_query([("q", "peas & beans"), ("page", "2")])
  assert query == "q=peas+%26+beans&page=2"
  assert url::encode_segment("herbs/spices") == "herbs%2Fspices"
  assert url::encode_segment("café") == "caf%C3%A9"
}
```

- `url::encode_query(pairs)` writes a whole query string from name and value pairs, as an
  HTML form does: a space becomes `+`, and `&`, `=` and other special bytes become `%XX`.
- `url::encode_segment(text)` encodes one segment of a path. Only letters, digits, `-`,
  `.`, `_` and `~` stay as they are, so a `/` inside the text cannot split the path.

Each has a decoder that reads back exactly what the encoder wrote:

```cheby
import std::url

test "decoding" {
  assert url::decode_query("q=peas+%26+beans&page=2") == Ok([("q", "peas & beans"), ("page", "2")])
  assert url::decode_segment("herbs%2Fspices") == Ok("herbs/spices")
  assert url::decode_segment("%FF") == Err(Nil)
}
```

`decode_query` keeps the pairs in order, repeated names included. A decoder gives `Err(Nil)`
when the decoded bytes are not valid UTF-8.

`std::url` does not parse whole URLs: you build a URL from its parts with the encoders, and
take one apart with string functions such as `string::split_once`.

## Summary

- `uuid::Uuid` is a 128-bit identifier. `uuid::v4` makes a random one, `uuid::v5` one
  computed from a namespace and a name, and `uuid::v7` one ordered by time.
- `uuid::show` writes the standard form, and `uuid::parse` reads it and three other forms.
- `random::with_generator` with a seed makes random UUIDs repeatable in tests.
- Text put into a URL must be percent-encoded: `url::encode_query` for a query string and
  `url::encode_segment` for a path segment, with `decode_query` and `decode_segment` to read
  them back.
