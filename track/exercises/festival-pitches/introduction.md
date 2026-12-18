# Type aliases

Types can get long. `List<(String, Int, Int)>` is a perfectly good type,
but a reader has to stop and work out what it means every time it shows
up. A **type alias** gives a type a second, shorter name that says what it
is for.

## Declaring an alias

An alias is a `type` declaration with `=` and the type it stands for:

```cheby
/// A distance, in metres.
type Metres = Int

/// A runner's name and the distance they ran.
type Run = (String, Metres)

/// The runs of a day.
type Log = List<Run>

fn longest(log: Log) -> Metres {
  case log {
    [] => 0
    [(_, distance), ..rest] => {
      let best = longest(rest)
      case distance > best {
        True => distance
        False => best
      }
    }
  }
}

test "aliases are just names" {
  let log: Log = [("Ivy", 5000), ("Oz", 10_000), ("Pip", 400)]
  assert longest(log) == 10_000
}
```

An alias is not a new type. `Metres` _is_ `Int`, `Run` _is_
`(String, Int)`, and `Log` _is_ `List<(String, Int)>`. You can pass a
plain list of tuples where a `Log` is expected, and use `+` on `Metres`,
because the compiler sees no difference at all. The alias only changes
what people read.

## What aliases are good for

Aliases earn their place in three situations:

- **Naming a meaning.** `fn pace(distance: Metres, time: Seconds)` says
  more than `fn pace(distance: Int, time: Int)`.
- **Shortening a long type** that appears in many signatures, like `Log`
  above.
- **Naming a function type.** A type such as `fn(Int) -> Bool` is hard to
  read inside other types. `type Check = fn(Int) -> Bool` turns
  `List<fn(Int) -> Bool>` into `List<Check>`.

```cheby
import std::list

/// A test that a number must pass.
type Check = fn(Int) -> Bool

fn at_least(minimum: Int) -> Check {
  fn(n) { n >= minimum }
}

fn passes_all(n: Int, checks: List<Check>) -> Bool {
  list::all(checks, fn(check) { check(n) })
}

test "an alias for a function type" {
  let even: Check = fn(n) { n % 2 == 0 }
  assert passes_all(12, [at_least(10), even])
  assert !passes_all(11, [at_least(10), even])
}
```

`at_least` returns a function. The function it returns remembers
`minimum`, so `at_least(10)` is a check for "at least 10". Functions that
build functions are common, and an alias makes their signatures readable.

## Aliases with type parameters

An alias can be generic. Each type parameter must be used in the type
that the alias stands for:

```cheby
import std::list

/// Values looked up by a name.
type Table<V> = List<(String, V)>

fn names<V>(table: Table<V>) -> List<String> {
  list::map(table, fn((name, _)) { name })
}

test "a generic alias" {
  let ages: Table<Int> = [("Ivy", 9), ("Oz", 11)]
  let pets: Table<String> = [("Ivy", "cat")]
  assert names(ages) == ["Ivy", "Oz"]
  assert names(pets) == ["Ivy"]
}
```

Aliases also save typing with the types of std modules, which are written
with their module: `type Phonebook = map::Map<String, String>` after
`import std::map`.

## When an alias is not enough

Because an alias is the same type as what it names, it cannot stop you
from mixing things up:

```cheby
type Metres = Int

type Seconds = Int

fn add(a: Metres, b: Seconds) -> Int {
  a + b
}

test "aliases do not keep units apart" {
  assert add(100, 20) == 120
}
```

Adding metres to seconds is nonsense, and the compiler is happy with it.
When values must not mix, make a real new type: a type with a single
variant that wraps the value. Programmers call this a **newtype**:

```cheby
type Metres {
  Metres(Int),
}

type Seconds {
  Seconds(Int),
}

fn further(a: Metres, b: Metres) -> Metres {
  let Metres(x) = a
  let Metres(y) = b
  Metres(x + y)
}

test "a newtype keeps its values apart" {
  assert further(Metres(100), Metres(20)) == Metres(120)
  assert Seconds(5) == Seconds(5)
}
```

Now `further(Metres(100), Seconds(20))` is a compile error. The price is
a little ceremony: you wrap values with the constructor, and unwrap them
with a pattern such as `let Metres(x) = a`. A single-variant pattern
always matches, so it is allowed in a `let`.

| You want                        | Use                                      |
| ------------------------------- | ---------------------------------------- |
| a shorter or clearer name       | an alias: `type Log = …`                 |
| a type the compiler keeps apart | a newtype: `type Metres { Metres(Int) }` |

## Summary

- `type Name = SomeType` declares an alias, another name for the same
  type. The two are interchangeable everywhere.
- Aliases name a meaning, shorten long types, and make function types
  readable: `type Check = fn(Int) -> Bool`.
- Aliases can have type parameters: `type Table<V> = List<(String, V)>`.
- An alias does not stop values from mixing. A single-variant type, a
  newtype, does.
