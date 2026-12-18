# Case

Cheby has no `if`. Every choice is a `case` expression: it looks at a
value, compares it with a list of **patterns**, and takes the first **arm**
whose pattern fits.

## A first case

```cheby
fn medal(place: Int) -> String {
  case place {
    1 => "gold"
    2 => "silver"
    3 => "bronze"
    _ => "no medal"
  }
}

test "medals" {
  assert medal(1) == "gold"
  assert medal(3) == "bronze"
  assert medal(7) == "no medal"
}
```

- `place` is the **subject**, the value being looked at.
- Each arm is a pattern, `=>`, and the value of the arm. One arm per line,
  with no comma after it.
- `1` is a **literal pattern**: it fits when the subject equals `1`.
- `_` is the **wildcard**: it fits anything.
- The arms are tried from top to bottom, and the first that fits wins.

A `case` is an expression, so it has a value, and every arm must give a value
of the same type. Here the whole `case` is the last expression of the body,
so its value is the function's result.

String literals are patterns too:

```cheby
fn greeting(language: String) -> String {
  case language {
    "fr" => "bonjour"
    "es" => "hola"
    _ => "hello"
  }
}

test "a greeting for each language" {
  assert greeting("fr") == "bonjour"
  assert greeting("de") == "hello"
}
```

## Case on a Bool

With no `if`, a yes-or-no choice is a `case` on a `Bool`:

```cheby
fn door(locked: Bool) -> String {
  case locked {
    True => "knock"
    False => "come in"
  }
}

test "a door" {
  assert door(True) == "knock"
}
```

## Every value must be covered

A `case` must have an arm for every value its subject can have. The
compiler checks this. Leave out the `False` arm above, and it says:

```text
error[E0061]: `case` does not cover every value
  |
2 |   case locked {
  |        ^^^^^^ `False` not covered
  |
  = help: add an arm for `False`
```

A `Bool` is covered by `True` and `False`. An `Int` or a `String` has far
too many values to list, so a `case` on one always needs a last arm that
catches the rest, such as `_`.

An arm that comes after one that already catches everything can never be
reached. The compiler warns about such an arm, because it is almost always
a mistake in the order of the arms:

```text
warning[W0010]: this arm can never match
  = help: remove the arm, or move it before the arms that cover it
```

## Several patterns in one arm

`|` between patterns means "or":

```cheby
fn is_weekend(day: String) -> Bool {
  case day {
    "Saturday" | "Sunday" => True
    _ => False
  }
}

test "weekends" {
  assert is_weekend("Sunday")
  assert !is_weekend("Monday")
}
```

## Binding a name

A lower-case name in a pattern fits anything, like `_`, and also binds the
value to that name inside the arm:

```cheby
fn describe(count: Int) -> String {
  case count {
    0 => "none"
    1 => "one"
    n => "{n} of them"
  }
}

test "a name in a pattern" {
  assert describe(0) == "none"
  assert describe(5) == "5 of them"
}
```

## Guards

An arm may end its pattern with `when` and a condition, a **guard**. The arm
is taken only when the pattern fits _and_ the condition is `True`:

```cheby
fn temperature_word(celsius: Int) -> String {
  case celsius {
    0 => "freezing point"
    c when c < 0 => "frost"
    c when c >= 30 => "hot"
    _ => "mild"
  }
}

test "guards" {
  assert temperature_word(0) == "freezing point"
  assert temperature_word(-5) == "frost"
  assert temperature_word(31) == "hot"
  assert temperature_word(15) == "mild"
}
```

The compiler does not look inside guards when it checks that every value is
covered, so a `case` with guards still needs an arm without one at the end.

## Several subjects

A `case` may look at several values at once. Separate the subjects with
commas, and give each arm one pattern per subject:

```cheby
fn outfit(cold: Bool, wet: Bool) -> String {
  case cold, wet {
    True, True => "boots and a coat"
    True, False => "a coat"
    False, True => "an umbrella"
    False, False => "a t-shirt"
  }
}

test "two subjects" {
  assert outfit(True, False) == "a coat"
  assert outfit(False, True) == "an umbrella"
}
```

The patterns mix freely: `_, True` fits any first value and a second value
of `True`, and a guard may use the names of every pattern of its arm.

## A case without a subject

When the choices are conditions rather than patterns, leave the subject out.
Each arm then starts with a `Bool` expression, the first one that is `True`
wins, and the last arm is `_`:

```cheby
fn grade(points: Int) -> String {
  case {
    points >= 90 => "A"
    points >= 75 => "B"
    points >= 50 => "C"
    _ => "try again"
  }
}

test "conditions in order" {
  assert grade(95) == "A"
  assert grade(75) == "B"
  assert grade(10) == "try again"
}
```

This is the form for "if this, else if that, else …".

## Subjects and arms can be any expression

The subject of a `case` can be any expression, such as the comparison and
the call below. An arm's value can be any expression too, a call or another
`case` included:

```cheby
fn absolute(n: Int) -> Int {
  case n < 0 {
    True => -n
    False => n
  }
}

fn distance_word(a: Int, b: Int) -> String {
  case absolute(a - b) {
    0 => "same place"
    d when d < 10 => "near"
    _ => "far"
  }
}

test "a call as the subject" {
  assert distance_word(3, 3) == "same place"
  assert distance_word(3, 10) == "near"
  assert distance_word(100, 3) == "far"
}
```

## Summary

- `case subject { pattern => value … }` takes the first arm whose pattern
  fits. One arm per line, no commas.
- Literal patterns such as `3` and `"fr"` fit equal values. `_` fits
  anything. A name fits anything and binds the value.
- `|` joins patterns: `"Sat" | "Sun" => …`.
- `when` adds a condition to an arm.
- `case a, b { x, y => … }` looks at several values at once.
- `case { condition => … _ => … }` chooses between conditions.
- Every `case` must cover every value, which the compiler checks. `Int`s
  and `String`s need a catch-all arm, and an arm that can never match is a
  warning.
