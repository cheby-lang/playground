# Instructions

Featherby & Daughters has carried letters by pigeon since 1871. Each pigeon wears a tiny
aluminium ring on its leg, and a message must fit on the ring. The company is going digital,
but the pigeons are not, so your code must squeeze every message into bytes and back.

## 1. Weigh a message

A pigeon can carry 60 bytes, not 60 letters, and an `é` weighs more than an `e`. Write
`weight`, which gives the number of bytes a message takes in UTF-8.

## 2. Engrave the ring

The ring's engraving machine only knows letters, digits, `-` and `_`. Write `engrave`,
which turns a message into URL-safe Base64 text for the machine, and `read_ring`, which turns
that text back into the message. A ring with scratches, which is not valid Base64, or whose
bytes are not valid UTF-8, gives `Err(Nil)`.

```text
engrave("Hi!")       // "SGkh"
read_ring("SGkh")    // Ok("Hi!")
```

## 3. Seal it

Important letters get a seal: the HMAC-SHA256 of the message's UTF-8 bytes under the
customer's secret key, written in hex. Write `seal`.

Then write `seal_matches`, which tells whether a seal belongs to a message and a key. A seal
that is not valid hex simply does not match. Compare with `digest::equal`.

## 4. Pack a parcel

Parcels travel in a binary format:

| Bytes | Contents                                       |
| ----- | ---------------------------------------------- |
| 2     | the length of the message in bytes, big-endian |
| n     | the message in UTF-8                           |
| 4     | the CRC32 of the message's bytes, big-endian   |

Write `pack`, which builds a parcel. A message longer than 65,535 bytes does not fit the
length field and gives `Err(Nil)`.

```text
pack("Hi")   // Ok of the bytes 00 02 48 69 4d 17 0e 0e
```

## 5. Unpack a parcel

Pigeons fly through storms. Write `unpack`, which reads a parcel back into its message, and
reports what went wrong with a `ParcelError`:

- `TooShort` when there are fewer than 6 bytes, so not even the length and the checksum,
- `WrongLength` when the length field does not match the number of bytes between it and the
  checksum,
- `Damaged` when the checksum does not match the message's bytes,
- `NotText` when the bytes are not valid UTF-8.

Check in that order. Every message that `pack` packs, `unpack` must unpack.
