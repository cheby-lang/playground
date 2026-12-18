# Instructions

The town of Brindlewick is proud of its clocktower. Besides the hours, it
shows the date on three brass dials and the day of the week in a little
window, where a wooden figure changes every midnight. The old mechanism has
worn out, and the clockmaker, Agathe, is building a new one that runs on
Cheby. She asks you for the calendar.

The tower follows the Gregorian calendar, extended backwards to the year 1.
A date is three `Int`s: the year, the month from 1 to 12, and the day of the
month.

## Leap years

A leap year has a 29th of February. A year is a leap year when it divides
by 4. A year that divides by 100 is the exception: it is a leap year only
when it also divides by 400. So 2024 and 2000 are leap years, and 2023 and
1900 are not. Write `is_leap_year`.

```text
calendar::is_leap_year(2000)
// => True
```

## Month lengths

Write `days_in_month`. April, June, September and November have 30 days,
February has 28 or 29, and the other months have 31. A month outside 1 to 12
has no days: return `0`.

```text
calendar::days_in_month(2024, 2)
// => 29
```

## Real dates

The dials can be turned to dates that never were, such as the 31st of April.
Write `is_valid_date`. A valid date has a year of 1 or more, a month from 1
to 12, and a day from 1 to the length of that month.

```text
calendar::is_valid_date(2023, 2, 29)
// => False
```

## Day of the year

The tower rings a small bell for each hundredth day of the year. Write
`day_of_year`, which takes a valid date and returns the number of its day
within the year, starting from 1 for the 1st of January.

```text
calendar::day_of_year(2024, 3, 1)
// => 61
```

## The day of the week

The 1st of January of the year 1 was a Monday, and the days of the week have
followed each other ever since: Monday, Tuesday, Wednesday, Thursday, Friday,
Saturday, Sunday. Write `weekday`, which names the day of the week of a valid
date.

```text
calendar::weekday(1969, 7, 20)
// => "Sunday"
```

## The window

Finally, write `dial`, which returns the text that the window shows: the day
of the week, the day, the name of the month and the year. For a date that
never was, the window shows `"No such day"`.

```text
calendar::dial(2000, 1, 1)
// => "Saturday, 1 January 2000"
calendar::dial(2023, 4, 31)
// => "No such day"
```
