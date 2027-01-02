# Instructions

Somebody has taken the prize jam from the village fair of Lower Quincely. All
forty jars of it. Inspector Plumley has a shoebox full of evidence: labels,
notes, the night watchman's book and the statements of a great many excited
neighbours. Nobody wrote anything down the same way twice.

Help the inspector read it. Your module is the casebook.

## 1. The number on the jar

Every prize jar has a number: two capital letters from A to Z, a `-` and four
digits. Write its pattern in the constant `jar_number`. A letter or a digit
right before or after it means that it is some other number.

Then write `is_jar_number`. It returns whether a label is a jar's number and
nothing else.

```text
is_jar_number("PL-0417")
// => True
is_jar_number("jar PL-0417")
// => False
```

## 2. Jars in a note

Write `jars`. It returns the numbers of all the jars that a note mentions, in
the order they come.

```text
jars("Found PL-0417 under the bed, and QU-0032 (empty) in the bath.")
// => ["PL-0417", "QU-0032"]
```

## 3. The night watchman

The watchman starts a line with the time when he sees somebody: the hour with
one or two digits, a `:`, and the minute with two. A space and the name follow.
The name ends at the first comma, or at the end of the line.

Write `sighting`. It returns the `Sighting` in a line, or `None` when the line
does not start like that. You need not check that the time is on a clock.

```text
sighting("21:40 Mrs Bramble, by the shed")
// => Some(Sighting { who: "Mrs Bramble", hour: 21, minute: 40 })
sighting("All quiet")
// => None
```

## 4. Tidy dates

The inspector sorts notes by date, which works only when the year comes first.
Write `tidy_dates`. It turns each date with two digits, two digits and four
digits around, and leaves the rest of the note alone.

```text
tidy_dates("Jam boiled 31/12/2026, stolen 02/01/2027.")
// => "Jam boiled 2026-12-31, stolen 2027-01-02."
```

## 5. An honest statement

In Lower Quincely everybody doubles their numbers to make a better story. Write
`honest`. It halves every whole number in a statement and drops what is left
over.

```text
honest("I saw 12 burglars with 40 spoons")
// => "I saw 6 burglars with 20 spoons"
```

## 6. The inspector's own patterns

Now the inspector has learned to write patterns, and will not stop. Write
`search`. It returns the notes in which the inspector's pattern matches. When
the pattern is wrong, it returns the error as text, so that the inspector can
see where the pen slipped.

```text
search(["Plum jam on the gate", "Quince, not touched"], "(?i)plum")
// => Ok(["Plum jam on the gate"])
search(["Plum jam on the gate"], "(plum|quince")
// => Err("unclosed group at 0")
```
