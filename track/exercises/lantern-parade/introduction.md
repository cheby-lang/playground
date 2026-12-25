# Refined aliases

Contracts say what a function asks and what it promises. Soon you notice the same condition in
one signature after another: a percentage from 0 to 100 here, a percentage from 0 to 100 there.
The condition does not belong to any one function. It belongs to the word _percentage_.

You know type aliases, which give a type a second name. A **refined alias** gives a name to some
of the values of a type, and says which ones.

## An alias with a condition

After the type comes `where`, a name for the value, and a condition:

```cheby
/// How full a kettle is, in percent.
pub type Percent = Int where p => p >= 0 && p <= 100

/// The water that is still missing from a kettle, in percent.
pub fn missing(full: Percent) -> Percent {
  100 - full
}

test "a kettle that is not full" {
  assert missing(30) == 70
}
```

Every place in a signature that says `Percent` now has the condition. For a parameter it works
as a `requires` clause: `missing(130)` panics at the call, before the function runs.

```text
precondition failed: Percent: p >= 0 && p <= 100
```

For the result it works as an `ensures` clause, with `postcondition failed`. As in a contract, a
text after `as` replaces the condition in the message:

```cheby
/// The number of players of a chess club's team.
pub type Team = Int where n => n > 0 as "a team has players"

/// The boards that `team` needs to practise.
pub fn boards(team: Team) -> Int {
  (team + 1) / 2
}

test "two players share a board" {
  assert boards(5) == 3
}
```

## It is still the same type

A refined alias is an alias. `Percent` and `Int` are one type, so you add two of them with `+`
and pass one wherever an `Int` goes, and nothing has to be wrapped or unwrapped. What the alias
adds is a **check where you write it**:

| You write the alias as            | It is checked                                              |
| --------------------------------- | ---------------------------------------------------------- |
| the type of a parameter           | before the call, as `requires` is                          |
| the type of a result              | when the function returns, as `ensures` is                 |
| the type of a field               | each time a value of the type is built, as an invariant is |
| the type of a `let`, `let p: … =` | when the value is bound, as an `assert` is                 |

Nowhere else. In the body of `missing` you may subtract and add as you like, and a number is
checked again only when it leaves through the result.

A `let` with a type is the short way to check a value in the middle of a function:

```cheby
pub type Percent = Int where p => p >= 0 && p <= 100

/// The battery of a lamp after `hours` hours, when each hour takes `rate` percent.
pub fn battery(hours: Int, rate: Int) -> String {
  let left: Percent = 100 - hours * rate
  "{left}% left"
}

test "a lamp runs down" {
  assert battery(4, 20) == "20% left"
}
```

`battery(6, 20)` panics with `assertion failed` and the same text.

## Inside lists and other data

An alias works inside other types too. A parameter of type `List<Percent>` checks every
element, and the report says which one is wrong:

```cheby
import std::list

pub type Percent = Int where p => p >= 0 && p <= 100

/// Whether every kettle in the kitchen is full.
pub fn all_full(kettles: List<Percent>) -> Bool {
  list::all(kettles, fn(full) { full == 100 })
}

test "one kettle has room" {
  assert !all_full([100, 80, 100])
  assert all_full([100, 100])
}
```

```text
precondition failed: Percent: p >= 0 && p <= 100
 value: element 1 of kettles
```

An alias may have a type parameter, and then the condition is about the shape and not about the
elements. This one is worth keeping:

```cheby
import std::list

/// A list with at least one item.
pub type NonEmpty<T> = List<T> where items => !list::is_empty(items) as "the list is empty"

/// The longest wait of a queue, in minutes. A queue has somebody in it.
pub fn longest(waits: NonEmpty<Int>) -> Int {
  list::fold(waits, 0, fn(most, wait) {
    case wait > most {
      True => wait
      False => most
    }
  })
}

test "the longest wait" {
  assert longest([4, 9, 2]) == 9
}
```

`NonEmpty<Percent>` has both: at least one item, and each of them a percentage.

## Alias, newtype or `Result`?

A refined alias guards against bugs. It does not read what people type. When a number comes from
outside, look at it first and return a `Result`, and use the alias for everything after that:

```cheby
import std::int

pub type Percent = Int where p => p >= 0 && p <= 100

/// Reads a percentage that somebody typed.
pub fn read(text: String) -> Result<Percent, String> {
  case int::parse(text) {
    Ok(n) when n >= 0 && n <= 100 => Ok(n)
    _ => Err("not a percentage: {text}")
  }
}

test "a person may type anything" {
  assert read("40") == Ok(40)
  assert read("140") == Err("not a percentage: 140")
  assert read("lots") == Err("not a percentage: lots")
}
```

Even here the alias helps. It checks the number inside the `Ok`, so if somebody breaks the `case`
one day, the mistake shows at once.

| You want                                                    | Use                                  |
| ----------------------------------------------------------- | ------------------------------------ |
| a number that must lie in a range, and is still a number    | a refined alias                      |
| two numbers that must never be mixed up, as pegs and metres | a type of its own, `type Pegs { … }` |
| a value from outside, which may be wrong                    | `Result`, then a refined alias       |

## Summary

- `type Percent = Int where p => condition` names the values of a type that fit a condition.
- The alias is the same type as before. It adds a check wherever you write it: at a parameter, a
  result, a field or a `let`.
- `as "…"` after the condition gives the message.
- Inside a `List`, an `Option` and other data, every value is checked, and the report says which
  one failed.
- Read outside values into a `Result` first. A failed check is a bug.
