# Records

A tuple such as `("Gull", 4, 120)` holds three values, but nothing in it
says what they mean. Is `4` the crew or the cannons? A **record** gives
each value a name. It is the type you reach for whenever data has more than
two or three parts.

## Declaring a record type

A record type is declared with `type`, a name that starts with an
upper-case letter, and a list of **fields** in braces. Each field has a
lower-case name and a type:

```cheby
/// A ship in the harbour.
type Ship {
  name: String,
  crew: Int,
  cargo_tonnes: Int,
}

test "a record value" {
  let ship = Ship { name: "Gull", crew: 4, cargo_tonnes: 120 }
  assert ship.crew == 4
}
```

`cheby fmt` puts each field on its own line, with a comma after every
one, the last included. A `///` comment above the type or above a field
documents it.

## Building a record

You build a value by writing the type's name and a value for every field,
in braces. The order of the fields does not matter, but none may be
missing:

```cheby
type Ship {
  name: String,
  crew: Int,
}

test "the order of the fields does not matter" {
  assert Ship { name: "Gull", crew: 4 } == Ship { crew: 4, name: "Gull" }
}
```

Two records are `==` when they are of the same type and every field is
`==`. Records can be printed for debugging with `{ship:?}`.

When you already have variables named like the fields, you can leave out
the `: value` part. `Ship { name, crew }` means
`Ship { name: name, crew: crew }`. This is called **field punning**:

```cheby
type Ship {
  name: String,
  crew: Int,
}

fn launch(name: String) -> Ship {
  let crew = 3
  Ship { name, crew }
}

test "punning fills a field from a variable of the same name" {
  assert launch("Gull") == Ship { name: "Gull", crew: 3 }
}
```

## Reading fields

A dot reads a field: `ship.name`. Fields can be used in string
interpolation directly:

```cheby
type Ship {
  name: String,
  crew: Int,
}

fn hail(ship: Ship) -> String {
  "Ahoy, {ship.name}! All {ship.crew} of you!"
}

test "a dot reads a field" {
  assert hail(Ship { name: "Gull", crew: 4 }) == "Ahoy, Gull! All 4 of you!"
}
```

The compiler must already know a value's type where you read a field. A
function's parameters always have their types written down, so this rarely
matters. It can matter inside an anonymous function, which a later lesson
shows. There you may have to write the parameter's type, as in
`fn(ship: Ship) { ship.name }`.

## Changing a record, without changing it

Values in Cheby never change. To "change" a record, you make a new one
that is a copy of the old one with some fields replaced. The **record
update** syntax does that: the type's name, then `..` and the old value,
then the fields that differ.

```cheby
type Ship {
  name: String,
  crew: Int,
  cargo_tonnes: Int,
}

fn hire(ship: Ship, sailors: Int) -> Ship {
  Ship { ..ship, crew: ship.crew + sailors }
}

test "an update copies every other field" {
  let gull = Ship { name: "Gull", crew: 4, cargo_tonnes: 120 }
  let bigger = hire(gull, 2)
  assert bigger == Ship { name: "Gull", crew: 6, cargo_tonnes: 120 }
  assert gull.crew == 4
}
```

The old `gull` is untouched: `hire` returned a new ship. Behind the
scenes, Cheby reuses the old record's memory when nothing else holds it,
so updates are cheap.

## Records inside records

A field can hold another record. Reading goes through one dot per level,
as in `ship.captain.name`. An update can reach inside too: a **field
path** such as `captain.age` replaces one field of the inner record and
keeps everything else.

```cheby
type Captain {
  name: String,
  age: Int,
}

type Ship {
  name: String,
  captain: Captain,
}

fn captain_birthday(ship: Ship) -> Ship {
  Ship { ..ship, captain.age: ship.captain.age + 1 }
}

fn new_captain(ship: Ship, name: String) -> Ship {
  Ship { ..ship, captain: Captain { name, age: 30 } }
}

test "a field path updates a field inside a field" {
  let gull = Ship { name: "Gull", captain: Captain { name: "Mira", age: 41 } }
  assert captain_birthday(gull).captain == Captain { name: "Mira", age: 42 }
  assert new_captain(gull, "Tam").captain.name == "Tam"
  assert new_captain(gull, "Tam").name == "Gull"
}
```

## Records in patterns

A pattern can take a record apart, like a tuple pattern does. List the
fields you want, and end with `..` to ignore the rest. A field with a
value after the colon must match that value:

```cheby
type Ship {
  name: String,
  crew: Int,
  cargo_tonnes: Int,
}

fn status(ship: Ship) -> String {
  case ship {
    Ship { crew: 0, .. } => "a ghost ship"
    Ship { name, cargo_tonnes: 0, .. } => "{name} sails empty"
    Ship { name, crew, .. } => "{name} sails with {crew} aboard"
  }
}

test "record patterns" {
  let Ship { name, .. } = Ship { name: "Gull", crew: 1, cargo_tonnes: 9 }
  assert name == "Gull"
  assert status(Ship { name: "Wisp", crew: 0, cargo_tonnes: 5 }) == "a ghost ship"
  assert status(Ship { name: "Gull", crew: 4, cargo_tonnes: 0 }) == "Gull sails empty"
  assert status(Ship { name: "Gull", crew: 4, cargo_tonnes: 7 }) == "Gull sails with 4 aboard"
}
```

`Ship { name, .. }` in a pattern is punning again: it binds the field
`name` to a variable called `name`. Write `Ship { name: ship_name, .. }` to
pick another variable name.

## Using a record type from another module

Another module, such as a test module, reaches a record type through the
module that declares it: `hotel::Guest`. To write the bare name `Guest`,
import the type by name. An item import lists names in braces after `::`,
and you keep the plain module import for everything else:

```text
import hedgehog_hotel::hotel
import hedgehog_hotel::hotel::{Guest, Room}
```

Importing a record type by name brings in its constructor too, so
`Guest { … }` works for building and matching.

## Summary

- `type Name { field: Type, … }` declares a record type.
- `Name { field: value, … }` builds a value with every field, in any order.
  `Name { field }` is short for `Name { field: field }`.
- `value.field` reads a field. Records are `==` when all their fields are.
- `Name { ..old, field: new }` makes a copy with some fields replaced. A
  field path such as `inner.field` reaches into a record inside a record.
- Patterns take records apart: `Name { field, .. }`, with literal values
  where a field must have one.
