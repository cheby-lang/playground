# Instructions

A buoy floats in Kelp Bay with a microphone hanging below it. Whales pass by
and sing, and the buoy turns every note into a number: its volume. You are
writing the program for the people on shore.

The song arrives note by note. Nobody knows how long a whale will sing, so the
program must never read further than it has to.

## 1. Echoes

A note bounces off the walls of the bay. Each echo is half as loud as the sound
before it, rounded down. Write `echoes`. It returns the volume of the note
itself and of every echo, until there is only silence, which is 0 and is not
part of the sequence.

```text
echoes(20)
// => a sequence of 20, 10, 5, 2, 1
```

## 2. The recording

The buoy's tape is read with a function: `Ok(Some(volume))` is a note,
`Ok(None)` is the end of the tape, and `Err(reason)` means that the tape is
damaged. Write `recording`. It turns such a function into a sequence.

## 3. All the noise

Write `total`. It adds up the volumes of a recording. When the recording broke
off, it returns the `Err` with the reason instead.

```text
total(of a tape with 3, 4 and 5)
// => Ok(12)
```

## 4. The first loud note

Write `first_loud`. It returns the first note that is at least as loud as
`volume`, without reading any further. It returns `Ok(None)` when the recording
ends without such a note, and the `Err` when the recording breaks off first.

```text
first_loud(of a tape with 3, 9 and damage after them, 8)
// => Ok(Some(9))
```

## 5. Live from the bay

Tonight the buoy is connected to the shore, and its notes arrive on a channel.
Write `live`. It returns the notes as a sequence that ends when the channel is
closed and empty.

A note that was received is gone from the channel. Several people on shore
will use your sequence, and each of them wants to hear the whole song.

## 6. A duet

Two whales sing the same song, and the second one starts `delay` notes ahead.
Write `duet`. It pairs each note of `song` with the note `delay` places after
it, and ends when there is no such note.

A whale song can be very long, or have no end at all, and the buoy's computer
is slow: every note must be computed only once.

```text
duet(a song of 1, 2, 3, 4 and 5, 2)
// => a sequence of (1, 3), (2, 4), (3, 5)
```
