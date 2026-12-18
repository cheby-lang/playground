# Instructions

The Gull Rock lighthouse has run on its own since its last keeper retired to
grow tomatoes. Its computer lights the lamps, reads the anemometer and sounds
the foghorn, and the coast guard wants to know what it does all night. You
are writing its logbook.

## 1. The wind

Write `report_wind`, which logs one reading of the wind, in knots:

| Knots       | Level   | Message       | Fields  |
| ----------- | ------- | ------------- | ------- |
| below 20    | `Info`  | `calm seas`   | none    |
| 20 to 49    | `Warn`  | `strong wind` | `knots` |
| 50 and more | `Error` | `storm`       | `knots` |

```text
report_wind(35)
// logs: WARN strong wind knots=35
```

## 2. The lamps

The lantern has a row of lamps, and each one is lit or out. Write
`check_lamps`, which logs one record per lamp, numbered from 1 in the order of
the list, and then a summary:

- a lit lamp: `Debug`, `lamp lit`, with the field `lamp`, its number,
- a lamp that is out: `Error`, `lamp out`, with the field `lamp`,
- at the end: `Info`, `lamps checked`, with the field `out`, how many lamps
  are out.

```text
check_lamps([True, False])
// logs: DEBUG lamp lit lamp=1
//       ERROR lamp out lamp=2
//       INFO lamps checked out=1
```

## 3. A night's watch

Write `night_watch`. It logs `watch begins` at `Info`, reports each wind
reading of the night with `report_wind`, in order, and logs `watch ends` at
`Info`. Every record of the watch carries the field `night`, the night's
number, before any field of its own.

```text
night_watch(7, [3, 22])
// logs: INFO watch begins night=7
//       INFO calm seas night=7
//       WARN strong wind night=7 knots=22
//       INFO watch ends night=7
```

## 4. The paper logbook

The coast guard still files a paper logbook. Write `entry`, which writes a
record as one of its lines: the record's time in RFC 3339 form, its level in
upper case, its message, and then, for each field in order, a space and
`name=value`.

```text
entry(record)
// => "2031-12-20T16:00:00Z ERROR storm knots=55"
```

## 5. Alerts

The coast guard only wants to hear about trouble. Write `alerts`, which runs
`body` and returns the logbook entries of the warnings and errors that `body`
logged, in the order it logged them. The other records are dropped. Once
`alerts` returns, records go wherever they went before.

```text
alerts(fn() {
  report_wind(10)
  report_wind(30)
})
// => ["2031-12-20T16:00:00Z WARN strong wind knots=30"]
```
