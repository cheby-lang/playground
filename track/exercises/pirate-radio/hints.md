# Hints

## General

- Each segment module has `show`, `seconds` and `to_json` with the signatures the interface
  asks for, `Self` replaced by the module's type. That is all it takes to satisfy `Segment`.
- Inside `station`, call the interface's functions as `Segment::seconds(s)`, and interpolate a
  segment with `{s}`.
- `plugin` has a bound, `S: Segment`, so a value of type `S` can become a `dyn Segment`.
  `decode::map(decoder, fn(s) -> dyn Segment { s })` converts every value a decoder gives.
- `segment_decoder` reads `"type"` with `use kind <- decode::then(decode::at(["type"], …))`,
  then looks the plugin up with `list::find`. `decode::failure` needs a placeholder segment: any `dyn Segment` will
  do, such as an empty jingle.
- `json::list` writes a list of anything that satisfies `json::ToJson`, and `dyn Segment`
  does, since `Segment` embeds it.
- For `running_order` and `on_air`, `list::scan` gives running totals. A fold that carries
  the start time of the next segment works too.
