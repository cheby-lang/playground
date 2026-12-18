# Instructions

Radio Driftwood broadcasts from an old trawler anchored just outside territorial waters. Its
programme is a list of **segments**: songs, shipping weather and jingles, and the crew keeps
inventing new kinds. The DJ, Captain Lou, writes each night's programme as JSON, and wants a
program that loads it, saves it, and prints the running order.

The design is a small plug-in system:

- `station.cheby` declares the interface `Segment`. A segment can be shown, knows how many
  seconds it lasts, and can write itself as JSON, because `Segment` embeds `Show` and
  `json::ToJson`.
- Each kind of segment lives in a module of its own, `song`, `weather` and `jingle`, with a
  `decoder` that reads it from JSON. None of them knows about `station`.
- A `Plugin` pairs the name of a kind with a decoder that gives a `dyn Segment`. The station
  reads a programme with whatever plugins it is given, so a new kind of segment needs a new
  module and a new plugin, and nothing else changes.

## The segments

| Kind      | JSON                                                                         | Shows as                     | Lasts                                        |
| --------- | ---------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------- |
| `song`    | `{"type":"song","title":"Sea Fever","artist":"The Barnacles","seconds":185}` | `Sea Fever by The Barnacles` | its `seconds`                                |
| `weather` | `{"type":"weather","area":"Dogger","wind":6}`                                | `Weather for Dogger, wind 6` | 45 seconds, or 60 when the wind is 8 or more |
| `jingle`  | `{"type":"jingle","text":"Radio Driftwood!"}`                                | `Jingle: Radio Driftwood!`   | 5 seconds                                    |

`to_json` writes the keys in the order shown, with `"type"` first. Each `decoder` reads the
other keys and ignores `"type"`.

## The station

In `station.cheby`, write:

- `plugin`, which makes a `Plugin` from a kind's name and a decoder of any type that satisfies
  `Segment`,
- `standard_plugins`, the plugins for `song`, `weather` and `jingle`,
- `segment_decoder`, which reads the `"type"` of a segment and decodes the segment with the
  plugin of that kind. A kind that no plugin knows fails with the expected name `"Segment"`,
- `load`, which reads a whole programme, a JSON array of segments, with some plugins. A
  problem gives the text that `json::show` writes for it,
- `save`, which writes a programme as compact JSON, so that `load` reads it back,
- `running_order`, which gives one line per segment: the time it starts, as minutes and two
  digits of seconds from the start of the programme, a space, and the segment,
- `on_air`, which gives the segment playing a given number of seconds into the programme, or
  `None` before the start or after the end. A segment is on air from its first second up to,
  but not including, the second the next one starts.

A running order looks like this:

```text
0:00 Sea Fever by The Barnacles
3:05 Jingle: Radio Driftwood!
3:10 Weather for Dogger, wind 9
```
