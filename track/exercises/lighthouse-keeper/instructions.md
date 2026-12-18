# Instructions

You are the new keeper of the lighthouse on Gull Rock. The old keeper, Morwenna, retired to
a cottage with a cat and forty pots of geraniums, and left you the lamp's controller: a
small program that she wrote in Cheby but never finished.

The controller reads signals from the harbour radio, turns the lamp, picks the colour of
each beam and keeps the logbook. Morwenna's note on the cabinet says: _"The radio lies,
the clock never does. Treat them differently."_

## 1. Read the radio

The harbour sends one word at a time: `"dusk"`, `"dawn"` or `"fog"`. The radio is old and
crackly, so anything else can arrive too.

Write `parse_signal`, which turns the word into a `Signal`. A word it does not know is not a
bug, it is weather: return `Err("unknown signal: <word>")`, with the word as it arrived.

```text
parse_signal("dusk")   // Ok(Dusk)
parse_signal("d#sk")   // Err("unknown signal: d#sk")
```

## 2. Colour the beam

Seen from the sea, the lamp shines in four sectors of 90 degrees each. Sector 0 (from 0 to
89 degrees) is white, sector 1 is red, sector 2 is white again and sector 3 is green.

Write `sector_colour`, which gives the colour of a sector. There are only four sectors, so
any other number is a bug in the controller: panic with the message
`no sector <sector>`.

Then write `colour_at`, which gives the colour at any bearing in degrees. Bearings come from
the lamp's motor, which counts on and on past 360 and can even run backwards, so `colour_at`
must first bring the bearing into the range 0 to 359. Because of that, `colour_at` never
panics.

```text
colour_at(100)    // "red"
colour_at(-10)    // "green", the same as 350 degrees
```

## 3. Turn the lamp

The lamp turns four times a minute. Write `rotations`, which says how many turns it makes in
a given number of minutes.

The minutes come from the lighthouse clock, which never runs backwards, so a negative number
means a bug somewhere in the controller. Check it with an assertion whose message is
`minutes cannot be negative`.

## 4. Trim the wicks

The constant `lamps` lists the lighthouse's lamps and the length of wick each one needs, in
millimetres. Write `wick_length`, which looks a lamp up by name.

Every caller takes the lamp's name from `lamps` itself, so a missing lamp is a bug. Use
`option::expect` with the message `no lamp called <name>`.

## 5. Keep the logbook

The controller writes each logbook entry as the time, a space, and the text, such as
`"21:45 lamp lit"`. The time comes from the clock, so every entry has one.

Write `entry_time`, which gives the time at the start of an entry. Take the entry apart with
`let assert`, and give the message `entry without a time: <entry>` in case the impossible
happens.

```text
entry_time("21:45 lamp lit")   // "21:45"
```
