# Hints

## Task 1

- A `case` on the command has an arm per command. A record update,
  `Model { ..model, coats: … }`, makes the next state.
- `list::append(model.coats, [(ticket, coat)])` hangs a coat after the
  others.
- `list::partition` splits the coats into the coat of the ticket and the
  other coats. Take a `(ticket, coat)` pair apart with
  `let (held, _) = hung`: a tuple has no `.0`.

## Task 2

- `gen::element(first, others)` draws a coat.
  `let assert [first, ..others] = wardrobe` gives its parts.
- `gen::map(coats, HandIn)` turns a generator of coats into one of commands.
  A constructor of one field is a function.
- `gen::constant(Count)` always draws `Count`.
- `gen::frequency` picks among generators by weight. Which generators there
  are depends on whether any coat hangs, so build them in a `case` on the
  tickets held.
- A local name cannot be `hand_in` or `collect`: those are functions of the
  module, and Cheby never binds a name twice.

## Task 3

- `property::Machine { start: …, command: commands, expect }` names the
  functions of the module as values. A field whose value has the field's name
  can be written once, as `expect`.

## Task 4

- A `case` on the command, and in the arms of `HandIn` and `Collect` a
  `case` on the `Option` that the real cloakroom gives.

## Task 5

- The test looks like the jukebox's in the lesson:
  `use <- property::check()`, then `let room = open(3)`, then
  `property::run_sequential(machine(3), fn(command) { perform(room, command) })`.
- If a broken cloakroom escapes, think of the shortest story that shows its
  bug, and check that your commands can tell it: enough hand-ins to fill every
  hook, collects of tickets that hold coats, and of tickets already collected.
