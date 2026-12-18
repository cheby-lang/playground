# Instructions

In 1989 the toy company Plinkworks sold a million copies of **Blip**, a pocket pet in an
egg-shaped case with three buttons and a screen of 32 by 16 pixels. Blip ate, slept, sulked
and, if neglected, got the hiccups.

Plinkworks wants Blip back as an app, and you have the original chip's notes. Everything
Blip knows fits in a few bytes, and the app must behave exactly like the chip, byte for byte.

## 1. Squeeze a stat into a byte

The new app computes Blip's stats as `Int`s, but the chip stores each one in a `U8`. Write
`to_stat`, which converts an `Int` to a `U8`. A value below 0 becomes 0, and a value
above 255 becomes 255.

## 2. Feed and play

Hunger and happiness are bytes from 0 to 255.

- `feed` lowers `hunger` by `meal`, but never below 0.
- `play` raises `happiness` by `fun`, but never above 255.

The chip never panicked, and neither may you.

## 3. Count the frames

The chip counts screen frames in one byte that rolls over from 255 back to 0. Write
`advance`, which moves the frame counter on by `ticks` frames.

```text
advance(250, 10)   // 4
```

## 4. Mood flags

One byte holds Blip's moods, one bit each. The constants `sleepy`, `hungry`, `sick` and
`grumpy` each have one bit set. Write:

- `has_mood`, which tells whether `moods` has the bit of `mood` set,
- `add_mood`, which sets that bit and leaves the others alone,
- `remove_mood`, which clears that bit and leaves the others alone,
- `mood_count`, which counts how many bits of `moods` are set, from 0 to 8.

## 5. Read the thermometer

Blip shivers below 5 °C. The thermometer sends the temperature as one byte in two's
complement, so the byte 246 means -10 °C. Write `celsius`, which reads the byte as an `I8`.

## 6. Paint the screen

The screen's palette packs a colour into 16 bits as `RRRRRGGGGGGBBBBB`: the top 5 bits of
red, then the top 6 bits of green, then the top 5 bits of blue. The low bits of each
channel are dropped.

Write `pack_colour`, which packs three `U8` channels into a `U16`, and `red_of`, which
gives back the red channel of a packed colour, with its dropped bits as zeros.

```text
pack_colour(255, 255, 255)   // 0xFFFF
pack_colour(255, 0, 0)       // 0xF800
red_of(0xF800)               // 248
```

## 7. Count a long life

The app keeps Blip's age in milliseconds. Fans have kept their Blips alive since 1989, and
the app must be ready for Blips that outlive their owners by a very long way. Write
`lifetime_ms`, which turns a number of days into milliseconds as an `I64`, so that it stays
exact even in JavaScript, where an `Int` stops at 2⁵³ - 1.
