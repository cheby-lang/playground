# Instructions

The hilltop observatory has more telescopes than astronomers. Until tonight,
the night assistant pointed them at the sky one after another, and by the time
the last patch of sky was counted, the sun was rising. The director wants every
telescope to work at once.

Each patch of sky is a `Patch` with a name and its readings, the brightness of
every point of light in it. The function `count_stars` is already written: it
counts the stars, which are the readings of 5 or more. A negative reading
means a cracked lens, and then `count_stars` panics with the message
`cracked lens over <name>`.

## 1. Start a telescope

Write `start_telescope`. It takes a scope and a patch, starts a fiber in the
scope that counts the stars of the patch, and returns that fiber without
waiting for it.

```text
use scope <- fiber::scope()
fiber::join(start_telescope(scope, orion))
// => Ok(3)
```

## 2. All at once

The director's favourite tool runs any list of jobs at the same time. Write
`all_at_once`. It takes a list of functions, runs each one on a fiber of its
own, and returns their values in the order of the list, or the `fiber::Panic`
of the first one that panicked.

The jobs must really run at the same time: a job may wait for another job of
the same list.

```text
all_at_once([fn() { "a" }, fn() { "b" }])
// => Ok(["a", "b"])
```

## 3. The survey

Write `survey`. It counts the stars of every patch, each with a telescope of
its own and all at the same time, and returns the counts in the order of the
patches. When a lens is cracked, the survey fails with that panic.

```text
survey([orion, lyra, dark])
// => Ok([3, 2, 0])
```

## 4. The night report

Each morning the director reads one line. Write `night_report`, which runs the
survey and describes how it went:

- `"<total> stars in <count> patches"` when every patch was counted,
- `"survey failed: <message>"` with the panic's message when it failed.

```text
night_report([orion, lyra, dark])
// => "5 stars in 3 patches"
night_report([lyra, cygnus])
// => "survey failed: cracked lens over Cygnus"
```

## 5. A short crew

On cloudy nights only a few assistants come in, and each can handle one
telescope. Write `survey_with_crew`, which counts every patch with at most
`crew` telescopes working at a time and returns the counts in the order of the
patches. You may assume that `crew` is at least 1 and that no lens is cracked.

```text
survey_with_crew([orion, lyra, dark, orion], 2)
// => [3, 2, 0, 3]
```
