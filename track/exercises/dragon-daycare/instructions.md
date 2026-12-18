# Instructions

In the hills above Ember Hollow, the Dragon Daycare looks after hatchlings
while their parents hunt and hoard. The keepers have a board of questions
that they ask about every little dragon all day long. Write the functions
that answer them.

## 1. Snack time

A hatchling gets hungry 3 hours after its last snack. Write `is_hungry`,
which takes the hours since the last snack and tells whether the dragon is
hungry.

```text
daycare::is_hungry(3)
// => True
daycare::is_hungry(1)
// => False
```

## 2. Flying lessons

A dragon may fly outside when it is at least 5 years old, but never in the
rain, which puts out its flame. Write `can_fly_outside`, which takes the
dragon's age and whether it is raining.

```text
daycare::can_fly_outside(6, False)
// => True
daycare::can_fly_outside(6, True)
// => False
```

## 3. Call a keeper

A keeper must come at once when a dragon is hungry, crying or breathing
fire. Write `needs_keeper`.

```text
daycare::needs_keeper(False, True, False)
// => True
```

## 4. Quiet hours

Every dragon naps from hour 13 to hour 15 of the day, both included. Write
`is_nap_time`, which takes the hour, from 0 to 23.

```text
daycare::is_nap_time(14)
// => True
daycare::is_nap_time(16)
// => False
```

## 5. The twins

Spark and Cinder are twins, and they quarrel only when exactly one of them is
awake. Write `twins_quarrel`, which takes whether each twin is awake.

```text
daycare::twins_quarrel(True, False)
// => True
daycare::twins_quarrel(True, True)
// => False
```

## 6. The board

The board shows one line per dragon: its name and whether it has been fed,
such as `Scorch fed: True`. Write `board_line`.

```text
daycare::board_line("Scorch", True)
// => "Scorch fed: True"
```
