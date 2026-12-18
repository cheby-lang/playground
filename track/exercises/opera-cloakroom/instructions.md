# Opera Cloakroom

On gala nights the cloakroom of the Teatro Lumière takes in hundreds of capes,
furs and top hats in the twenty minutes before the overture, and hands them all
back in the ten minutes after the final bow. Last season it gave a baron's
velvet cape to a tenor, twice. The theatre has a new cloakroom program, and
Signora Bellini, who runs the cloakroom, wants proof that it never mixes up a
coat again.

The real cloakroom is at the top of `src/cloakroom.cheby`, already written:

- `open(hooks)` opens a cloakroom with that many hooks.
- `hand_in(room, coat)` hangs a coat and gives its ticket, `Some(1)` for the
  first coat of the night, `Some(2)` for the next and so on, or `None` when
  every hook is taken. A ticket number is never given twice in a night.
- `collect(room, ticket)` gives the coat back and frees its hook, or `None`
  when no coat hangs on that ticket.
- `count_coats(room)` is the number of coats on the hooks.

Your job is to write a model of it. The model's state is a `Model`: the
number of hooks, the next ticket, and the coats on the hooks as a list of
`(ticket, coat)` pairs, oldest first. A guest's `Command` is `HandIn(coat)`,
`Collect(ticket)` or `Count`, and the cloakroom's `Reply` is `Ticket(n)`,
`Full`, `Coat(coat)`, `NoCoat` or `Coats(n)`.

## 1. What the model expects

Write `expect`, which gives the model's next state and its reply to a
command:

- `HandIn(coat)` hangs the coat on the next ticket, after the coats already
  there, and replies `Ticket(n)`. When every hook is taken, nothing changes
  and the reply is `Full`.
- `Collect(ticket)` takes the coat of that ticket off its hook and replies
  `Coat(coat)`. When no coat hangs on the ticket, nothing changes and the
  reply is `NoCoat`.
- `Count` changes nothing and replies `Coats(n)`.

## 2. What guests do

Write `commands`, the generator of the next command in a state:

- Guests hand in coats of the `wardrobe`, and every coat of it comes up.
- Guests collect coats. Most of the time the ticket holds a coat, but
  sometimes it is any ticket from 1 to `next_ticket`. That includes tickets
  already collected, and the next one, which nobody has yet.
- Now and then, someone counts the coats.

The tests look at 300 commands for a state. They expect hand-ins and collects
to be most of them, a few counts, at least half of the collects to name a
ticket that holds a coat, and none to name a ticket outside 1 to
`next_ticket`.

## 3. The machine

Write `machine`, which gives the model of a cloakroom with a given number of
hooks as a `property::Machine`. Its `start` has every hook free and 1 as the
next ticket, and its other fields are your `commands` and your `expect`.

## 4. Run a command

Write `perform`, which runs a command on the real cloakroom and turns what it
gives into a `Reply`.

## 5. The hunt

Now check the real cloakroom against your model. Write a test in
`src/cloakroom.cheby` that opens a cloakroom of 3 hooks inside
`property::check` and runs `property::run_sequential` with your machine on
it.

The tests do the same, and then go hunting. They run your machine against five
broken cloakrooms from other theatres, and your machine must find what is wrong
with each: one gives a ticket twice, one is a hook short, one keeps a coat
after giving it back, one hands out the newest coat for any ticket, and one
counts every coat it ever took in. A machine only finds what its commands
reach.
