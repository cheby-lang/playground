# Bytes and encodings

A `String` is text: a sequence of Unicode code points, such as `h`, `é` or `🐦`. But files,
network packets, images and hashes are not text. They are **bytes**, numbers from 0 to 255,
and the same text can become different bytes depending on how it is encoded. For bytes,
Cheby has the type `Bytes` in `std::bytes`.

## `Bytes`

A `Bytes` value is an immutable sequence of bytes. It lives in `std::bytes` and is written
`bytes::Bytes` after `import std::bytes`. Each byte is a `U8`.

```cheby
import std::bytes

test "making bytes" {
  let empty = bytes::new()
  let three = bytes::from_list([0x48, 0x69, 0x21])
  let text = bytes::from_string("Hi!")
  assert bytes::is_empty(empty)
  assert three == text
  assert bytes::length(text) == 3
  assert bytes::get(text, 0) == Some(0x48)
  assert bytes::get(text, 9) == None
}
```

`bytes::from_string` encodes text as UTF-8, the encoding of the web. Every ASCII character is
one byte, but other characters take two to four:

```cheby
import std::bytes
import std::string

test "code points and bytes" {
  assert string::length("café") == 4
  assert bytes::length(bytes::from_string("café")) == 5
  assert string::from_bytes(bytes::from_string("café")) == Ok("café")
  assert string::from_bytes(bytes::from_list([0xFF])) == Err(Nil)
}
```

`string::from_bytes` decodes UTF-8 and gives `Err(Nil)` for bytes that are not valid UTF-8,
because not every sequence of bytes is text.

`Bytes` cannot be interpolated with `{data}`, because there is no single right way to show
bytes as text. `{data:?}` shows them for debugging, as `bytes::from_list([0x48, 0x69])`.

## Building and cutting

Like everything in Cheby, a `Bytes` never changes. Each function returns a new value:

| Function                         | Result                                      |
| -------------------------------- | ------------------------------------------- |
| `bytes::push(data, byte)`        | `data` with one byte more at the end        |
| `bytes::append(data, other)`     | `data` followed by `other`                  |
| `bytes::concat(parts)`           | every part of a list, one after another     |
| `bytes::slice(data, start, end)` | the bytes from `start` to just before `end` |
| `bytes::to_list(data)`           | the bytes as a `List<U8>`                   |
| `bytes::fold(data, initial, f)`  | a value built from each byte, front to back |

`slice` clamps its bounds to the data, so it never panics.

## Numbers wider than a byte

Binary formats store a `U16` in two bytes, a `U32` in four, and so on. The order of those
bytes is the **byte order**: big-endian puts the most significant byte first, as networks do,
and little-endian puts it last, as most processors do. `std::bytes` has a `push_` and a
`read_` function for each width and order:

```cheby
import std::bytes

test "a number in two byte orders" {
  let big = bytes::push_u16_be(bytes::new(), 0x0102)
  let little = bytes::push_u16_le(bytes::new(), 0x0102)
  assert bytes::to_list(big) == [0x01, 0x02]
  assert bytes::to_list(little) == [0x02, 0x01]
  assert bytes::read_u16_be(big, 0) == Some(0x0102)
  assert bytes::read_u32_be(big, 0) == None
}
```

A `read_` function takes the offset of the first byte, and gives `None` when there are not
enough bytes there.

## Bytes as text: hex and Base64

To put bytes where only text may go, in a URL, an email or a JSON document, you encode them
as text.

`std::hex` writes each byte as two hex digits. It is easy for a person to read, and twice as
long as the bytes. `std::base64` packs every three bytes into four characters, so it is
shorter. It has two alphabets: `encode` uses `+` and `/` and pads with `=`, and
`url_encode` uses `-` and `_` and leaves out the padding, so the text is safe in a URL.

```cheby
import std::base64
import std::bytes
import std::hex

test "two ways to write bytes as text" {
  let data = bytes::from_list([0xFB, 0xFF])
  assert hex::encode(data) == "fbff"
  assert base64::encode(data) == "+/8="
  assert base64::url_encode(data) == "-_8"
  assert hex::decode("FBFF") == Ok(data)
  assert base64::url_decode("-_8") == Ok(data)
  assert hex::decode("0xfb") == Err(Nil)
}
```

Decoding is strict, so it returns a `Result`: any character outside the alphabet, or a length
that no encoding gives, is `Err(Nil)`.

## Hashes, HMACs and checksums

`std::digest` computes fingerprints of bytes.

- `digest::hash(algorithm, data)` is a cryptographic hash: `Sha1`, `Sha256`, `Sha384` or
  `Sha512`. Equal data gives equal hashes, and finding two inputs with the same SHA-256
  hash is, as far as anyone knows, impossible.
- `digest::hmac(algorithm, key, data)` is a hash that also depends on a secret key. Only
  someone who knows the key can compute it, so it proves who wrote the data and that nobody
  changed it.
- `digest::equal(a, b)` compares two hashes in a time that does not depend on where they
  differ, so that an attacker cannot learn a correct HMAC one byte at a time. Use it, rather
  than `==`, to check an HMAC.
- `digest::crc32(data)` is a quick `U32` checksum that catches accidental damage, such as a
  flipped bit, but gives no protection against someone changing the data on purpose.

```cheby
import std::bytes
import std::digest
import std::hex

test "fingerprints" {
  let data = bytes::from_string("123456789")
  assert digest::crc32(data) == 0xCBF43926
  let sum = digest::hash(digest::Sha256, data)
  assert bytes::length(sum) == 32
  assert hex::encode(sum) == "15e2b0d3c33891ebb0f1ef609ec419420c20e320ce94c65fbc8c3312448eb225"
  let key = bytes::from_string("secret")
  let tag = digest::hmac(digest::Sha256, key, data)
  assert digest::equal(tag, digest::hmac(digest::Sha256, key, data))
}
```

## Summary

- `bytes::Bytes` is an immutable sequence of `U8`s, for binary data.
- `bytes::from_string` encodes text as UTF-8, and `string::from_bytes` decodes it, with
  `Err(Nil)` for invalid UTF-8. A character can take several bytes.
- `push`, `append`, `concat` and `slice` build and cut bytes. `push_u32_be` and
  `read_u32_be` and their siblings write and read wider numbers in a chosen byte order.
- `hex` and `base64` turn bytes into text and back. `base64::url_encode` is safe in URLs.
- `digest::hash`, `digest::hmac` and `digest::crc32` fingerprint bytes, and
  `digest::equal` compares secrets safely.
