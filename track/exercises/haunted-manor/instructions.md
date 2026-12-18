# Instructions

Hollowmere Manor is the most haunted house in the county, and its tours sell out every
night. During each tour the guests report what they see on an app, and the app sends the
reports as JSON. The manor's caretaker, Mrs Grimsditch, wants the reports stored, read back
and counted, and she has asked you to write the code.

The file `src/sighting.cheby` already declares the types. A `Ghost` is a wailer, a headless
ghost, or a poltergeist that throws some number of objects. A `Sighting` records the room,
the minute of the tour, the ghost, how far the temperature dropped (the chill, in degrees),
the names of the witnesses, and an optional note.

## 1. Write a ghost

A ghost is written as an object with a `"kind"` key. A poltergeist also has a `"thrown"`
key, the number of objects it threw:

```text
{"kind":"wailer"}
{"kind":"headless"}
{"kind":"poltergeist","thrown":3}
```

Write `ghost_to_json`.

## 2. Write a sighting

A sighting is an object with the keys `room`, `minute`, `ghost`, `chill`, `witnesses` and
`note`, in that order. A missing note is written as `null`:

```text
{"room":"library","minute":12,"ghost":{"kind":"wailer"},"chill":2.5,"witnesses":["Ada","Bo"],"note":null}
```

Write `to_json`. Because it is called `to_json` and is `pub`, `Sighting` satisfies
`json::ToJson`, and `json::list(sightings)` will write a whole list of sightings.

## 3. Read a ghost

Write `ghost_decoder`, which reads the JSON of task 1. A kind that the manor has never seen,
such as `"banshee"`, fails with the expected name `"Ghost"`.

## 4. Read a sighting

Write `decoder`, which reads the JSON of task 2. The app is not always careful, so:

- `witnesses` may be missing, and then there were none,
- `note` may be `null` or missing, and then there is no note,
- `chill` may be written as a whole number, such as `3`.

## 5. Read the night's log

At the end of the night the app sends one document:

```text
{"manor": "Hollowmere", "sightings": [ ... ]}
```

Write `read_log`, which gives the list of sightings. When the text is not JSON or does not
fit, give the error as the text that `json::show` writes, so that Mrs Grimsditch can read it.

## 6. Count the old records

Before the app, the manor's ghosts were recorded in all kinds of homemade JSON, with no two
documents alike. Mrs Grimsditch wants to know how much there is. Write `count_values`,
which counts the values in a document that are not arrays or objects, at any depth. An empty
array or object holds none.

```text
{"a": [1, null, {"b": "boo"}], "c": {}}   // 3
```
