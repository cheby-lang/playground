# Snowplough Night

It snowed all evening in Frostholm, and by midnight the streets are white
from wall to wall. The town's only snowplough, an orange monster called
Big Bertha, is driven by a little computer that runs programs of single
letters. Bertha's last programmer left for somewhere warm. You are the new
one.

## The town

Frostholm is a grid of street corners. A position is a tuple `(x, y)`:
`x` grows to the east and `y` to the north. The town has a `width` and a
`height`, so the corners run from `(0, 0)` to `(width - 1, height - 1)`.
Some corners have parked cars on them, and Bertha must never drive into
one.

The stub declares the types: `Heading`, `Command`, `Plough`, `Town` and
`PloughError`.

## Starting up

Write `start`, which puts a plough at a position, facing north, with its
blade up and nothing cleared yet.

## Steering

Write `turn_left` and `turn_right`, which turn a heading a quarter turn,
and `ahead`, which returns the corner one step from a position in the
direction of a heading.

## Reading programs

A program is a string of letters:

| Letter | Command     | What Bertha does                          |
| ------ | ----------- | ----------------------------------------- |
| `F`    | `Forward`   | drives one corner ahead                   |
| `L`    | `Left`      | turns a quarter to the left, on the spot  |
| `R`    | `Right`     | turns a quarter to the right, on the spot |
| `D`    | `BladeDown` | lowers the blade                          |
| `U`    | `BladeUp`   | raises the blade                          |

Spaces may separate groups of letters, as in `"DFF RFF"`, and are skipped.
Write `parse`, which reads a program into a list of commands. Any other
character is an `UnknownCommand` error with the character and its
position in the program, counting from 0 and counting spaces too.

## Driving

Write `step`, which carries out one command:

- Turning changes only the heading, and raising the blade changes only
  the blade.
- Lowering the blade clears the corner under the plough.
- Driving forward moves to the corner ahead. A corner outside the town is
  an `OffMap` error, and a corner with a car is a `Crash` error, both with
  the corner Bertha tried to reach. With the blade down, the new corner is
  cleared.

`cleared` lists every corner cleared so far, in the order it was first
cleared, each corner once.

Then write `run`, which reads a program and carries out every command in
order, stopping at the first error.

## The morning report

The mayor wants one line about the night. Write `report`, which runs a
program and describes how it went:

| What happened        | Report                                             |
| -------------------- | -------------------------------------------------- |
| the program ran      | `"Cleared 5 corners, ended at (2, 3) facing west"` |
| an unknown command   | `"Unknown command Z at 4"`                         |
| Bertha left the town | `"Drove off the map at (-1, 0)"`                   |
| Bertha hit a car     | `"Crashed into a car at (1, 1)"`                   |

Write `1 corner` for a single corner, and the heading in lower case.
