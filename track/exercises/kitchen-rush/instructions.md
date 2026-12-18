# Instructions

It is noon at the Seven Bowls, the busiest noodle bar on Lantern Street. The
waiter clips tickets to the rail above the stove, the cooks pull them down one
at a time, and every finished bowl goes on the pass, the steel shelf where the
waiter picks it up. When the clock says two, the kitchen closes, whatever is
still in the pot.

The owner wants to know how many cooks to hire, so you are writing a
simulation of the lunch rush. It runs a thousand times faster than the real
kitchen: a dish that takes 8 minutes takes 8 milliseconds in the simulation.
The constant `menu` lists each dish and the minutes it takes.

## The dishes

Write `cook_time`, which gives the time a dish takes in the simulation, or
`Err("not on the menu: <dish>")` for a dish the kitchen does not make.

```text
cook_time("ramen")
// => Ok(duration::milliseconds(8))
cook_time("pizza")
// => Err("not on the menu: pizza")
```

## A cook

Write `cook`. The cook with the given number makes the dish of a ticket. That
takes the dish's time, and then the bowl comes out with the ticket's number,
the dish and the cook's number. A dish that is not on the menu is refused at
once, with the reason from `cook_time`.

```text
cook(2, Ticket { number: 14, dish: "gyoza" })
// => Ok(Bowl { ticket: 14, dish: "gyoza", cook: 2 })   (after 5 milliseconds)
```

## The lunch rush

Write `lunch_rush`, which runs the whole rush with `cooks` cooks, numbered from
1:

- The waiter puts the tickets on the rail, in order.
- Each cook is a fiber of its own. A cook pulls the next ticket from the rail,
  cooks it, puts the result on the pass and pulls the next ticket, until the
  rail is empty and the waiter has no more tickets.
- Meanwhile `lunch_rush` itself takes everything off the pass.

`lunch_rush` returns a `Service`: the bowls served and the numbers of the
tickets refused, both sorted by ticket number. The cooks work at the same
time, so three curries for three cooks take 12 milliseconds, not 36.

```text
lunch_rush([ramen #1, pizza #2, tea #3, gyoza #4], 2)
// => Ok(Service { served: [ramen #1, tea #3, gyoza #4], refused: [2] })
```

## Closing time

Write `rush_hour`, which runs the rush like `lunch_rush` but closes the kitchen
when `closing` has passed since it opened. It returns the sorted numbers of the tickets whose
bowls reached the pass before closing. At closing, the cooks stop at once,
even in the middle of a dish, and the rest of the tickets are never cooked.
When every ticket is done before closing, the kitchen closes right away.

```text
rush_hour([ramen #1, gyoza #2, curry #3], 1, duration::milliseconds(14))
// => Ok([1, 2])   (ramen is ready at 8, gyoza at 13, curry would be at 25)
```
