# Hints

## General

- Build packets with `bytes::new()` and the `bytes::push_…_be` functions, and read them
  with `bytes::read_…_be`, which give `None` past the end.
- `u32::from_int`, `i16::from_int` and `u16::from_int` give `Err(Nil)` for numbers that
  do not fit, which is exactly what `encode` must report. `int::from_u32` and friends widen
  back.
- Encode the payload first, then wrap it in the header and the checksum. A helper that
  encodes a list of distances, folding over it with `result::try`, keeps `encode` short.
- In `decode`, the total size a packet should have is `4 + length + 4`. Compare it with
  `bytes::length` to tell `Truncated` from `TrailingBytes`.
- `decode_stream` needs to know where one packet ends. Read the length field of the first
  packet, cut that packet off with `bytes::slice`, decode it, and recurse on the rest.
- `let guard Some(x) = … else { Err(…) }` and `guard condition else { Err(…) }` keep each
  check on a line of its own.
