# Instructions

Every October the sailing club of the Bay of Wrens holds the Autumn Regatta.
The boats race around a course of buoys, and the wind on the bay is never
steady: a gust can push a boat along or hold it back on every leg.

The club has run the regatta in a simulation since a disputed finish in 1987
ended with a rowing boat in the harbour master's office. Every simulated race
starts from a seed, which goes into the club's records, so that any race can be
run again and come out exactly the same. You are writing the new simulation.

A `Boat` has a name and a speed in calm water, in metres per minute. A course
is a list of legs, each a distance in metres.

## A leg

To sail a leg, draw the gust for the leg with
`random::next_int_between(generator, -20, 20)` and add it to the boat's speed.
A boat never goes slower than 1 metre per minute, whatever the gust. The leg
takes `metres * 60_000 / speed` milliseconds, in whole milliseconds, where
`speed` is the boat's speed with the gust.

Write `leg_time`, which returns the time of the leg and the generator after the
gust.

```text
leg_time(random::from_seed(1), Boat { name: "Heron", speed: 150 }, 1000)
// the gust is 7, so the Heron makes 157 metres a minute
// => (duration::milliseconds(382_165), <the generator after the gust>)
```

## A course

Write `sail`, which sails every leg of a course in order, each leg with the
generator that the leg before it left, and returns the total time.

## The crews

Each boat in a race gets a generator of its own, so that one boat's gusts do
not depend on how many legs another boat has sailed. Write `crews`, which
makes the generators of `count` boats from the race's seed:
`random::split(random::from_seed(seed))` gives the first boat's generator and
a generator for the rest. Splitting that one gives the second boat's generator
and a new one for the rest, and so on.

## The race

Write `race`. Every boat sails the course on a fiber of its own. The first
boat gets the first generator from `crews`, the second boat the second, and so
on. When a boat finishes, it tells the race committee its name and its time
through a channel. The committee, which is the body of the scope, waits for
every boat and ranks them: the fastest first, and boats with the same time in
the order of their names.

Whichever fiber runs first, the same seed gives the same results.

```text
race(2026, [heron, puffin, tern], [1000, 500, 2000])
// => Ok([("Tern", 1252.69s), ("Heron", 1333.607s), ("Puffin", 1521.137s)])
```

## The announcement

Write `announce`, which logs the ranked results of a race:

- the winner, at `Info`, with the message `winner` and the fields `boat`, the
  winner's name, and `time`, the winning time as `duration::show` writes it,
- then, in order, each other boat whose time is more than twice the winner's,
  at `Warn`, with the message `far behind` and the field `boat`.

A race with no finishers logs `no finishers` at `Warn` instead.

```text
announce([("Tern", 100s), ("Heron", 200s), ("Puffin", 200.5s)])
// logs: INFO winner boat=Tern time=100s
//       WARN far behind boat=Puffin
```
