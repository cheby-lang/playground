# Festival Pitches

Every August, the Bramblefield folk festival turns a sheep meadow into a
town of tents. Marguerite, the site manager, plans the camping field, and
her notes are full of numbers that nobody else can read. She asks you to
put the plan into Cheby, with types that say what the numbers mean.

The stub declares these types for you:

| Type        | Stands for                 | Meaning                                    |
| ----------- | -------------------------- | ------------------------------------------ |
| `Metres`    | `Int`                      | a length on the field                      |
| `Pitch`     | `(String, Metres, Metres)` | a camper's name, a pitch's width and depth |
| `Field`     | `List<Pitch>`              | every pitch of the field                   |
| `Lookup<V>` | `List<(String, V)>`        | values looked up by name                   |
| `Rule`      | `fn(Pitch) -> Bool`        | a rule that a pitch must follow            |

`Pegs` is different: it is a newtype, `Pegs(Int)`, so that a number of
tent pegs never gets mixed up with a number of metres.

## 1. Area

Write `area`, which returns the area of a pitch in square metres.

## 2. The whole field

Write `total_area`, which returns the area of all the pitches of a field
together.

## 3. Look it up

Marguerite keeps little tables of facts about campers, such as their
arrival day or the colour of their tent. Write `lookup`, which returns the
value for a name from any `Lookup` table, or `None` when the name is not
in it. When a name appears more than once, the first entry counts.

## 4. Tent pegs

Each pitch is roped off with one peg per metre of its edge. Write
`pegs_for`, which returns the pegs that a pitch needs. Then write
`total_pegs`, which adds up a list of peg counts for the order to the
hardware shop.

```text
pegs_for(("Ivy", 3, 4))       // Pegs(14)
total_pegs([Pegs(14), Pegs(8)])  // Pegs(22)
```

## 5. Rules

Some parts of the field have rules about the size of a pitch. Write
`at_least`, which takes a minimum width and depth, and returns a `Rule`
that a pitch follows when it is at least that wide and at least that deep.

## 6. Rule breakers

Write `rule_breakers`, which takes a field and a list of rules, and returns
the names of the campers whose pitch breaks at least one rule, in the
order of the field.
