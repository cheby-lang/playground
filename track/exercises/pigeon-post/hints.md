# Hints

## General

- `cheby doc std::bytes`, `cheby doc std::base64`, `cheby doc std::hex` and
  `cheby doc std::digest` list the functions you need.

## Task 1

- `cheby doc bytes::from_string` and `cheby doc bytes::length`.

## Task 2

- `cheby doc base64::url_encode` and `cheby doc base64::url_decode`.
- Decoding has two steps that can fail. `use data <- result::try(…)` passes the bytes on,
  and `cheby doc string::from_bytes` reads them as text.

## Task 3

- `cheby doc digest::hmac` takes the algorithm `digest::Sha256`, the key and the data, both
  as bytes.
- A small private helper that computes the HMAC can serve both functions.
- `hex::decode` gives a `Result`: an `Err` means no match.

## Task 4

- `cheby doc u16::from_int` fails for lengths above 65,535, which is exactly the error you
  need.
- Start from `bytes::new()` and build the parcel in a pipeline with `bytes::push_u16_be`,
  `bytes::append` and `bytes::push_u32_be`.
- `cheby doc digest::crc32`.

## Task 5

- `guard condition else { Err(…) }` and `let guard Some(x) = … else { Err(…) }` leave the
  function early with an error.
- The checksum is the last 4 bytes, at offset `size - 4`, and the message lies between
  offset 2 and `size - 4`: `cheby doc bytes::slice`.
- `cheby doc result::replace_error` turns the `Err(Nil)` of `string::from_bytes` into
  `NotText`.
