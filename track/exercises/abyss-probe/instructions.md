# Instructions

The research ship _Marguerite_ lowers a probe called Nautilette into the Kermadec Trench,
ten kilometres down. The probe talks to the ship over a thin acoustic link that loses and
scrambles bits whenever a whale sings nearby. Your job is the ship's end: turn the probe's
readings into packets of bytes for testing, and turn packets back into readings, rejecting
every packet that the ocean has garbled.

## The packet format

Every number is big-endian.

| Offset     | Size   | Contents                                               |
| ---------- | ------ | ------------------------------------------------------ |
| 0          | 1      | the magic byte `0xAB`                                  |
| 1          | 1      | the kind of reading, from 1 to 4                       |
| 2          | 2      | the length of the payload in bytes, a `U16`            |
| 4          | length | the payload                                            |
| 4 + length | 4      | the CRC32 of every byte before it, magic byte included |

The four kinds of reading, and their payloads:

| Kind | Reading       | Payload                                                   |
| ---- | ------------- | --------------------------------------------------------- |
| 1    | `Depth`       | a `U32`: the depth in centimetres                         |
| 2    | `Temperature` | an `I16`: the water temperature in hundredths of a degree |
| 3    | `Sonar`       | any number of `U16`s: echo distances in metres, in order  |
| 4    | `Log`         | UTF-8 text from the probe's computer                      |

## What to write

`encode` turns a `Reading` into a packet. It gives `Err(Nil)` when a value does not fit its
field: a depth outside a `U32`, a temperature outside an `I16`, a distance outside a `U16`,
or a payload longer than 65,535 bytes.

`decode` turns one packet into a `Reading`, and says what is wrong with a bad one. Check in
this order, and report the first problem:

1. `Truncated`: the packet is shorter than its header, or shorter than its length field
   says it should be.
2. `TrailingBytes`: the packet is longer than its length field says.
3. `BadMagic(byte)`: the first byte is not `0xAB`.
4. `BadChecksum`: the CRC32 does not match.
5. `UnknownKind(kind)`: the kind is not 1 to 4.
6. `BadPayload`: the payload does not fit its kind: a depth that is not 4 bytes, a
   temperature that is not 2 bytes, sonar with an odd number of bytes, or a log that is not
   valid UTF-8.

`decode_stream` reads a whole recording: packets one after another with nothing between
them. It gives every reading in order, or the first error. An empty recording holds no
readings.

Finally, `deepest` gives the greatest depth among some readings, in centimetres, or `None`
when there is no depth reading.

Every reading that `encode` accepts, `decode` must give back unchanged.
