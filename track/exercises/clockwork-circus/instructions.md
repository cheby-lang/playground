# Instructions

The Clockwork Circus tours the valley towns with a tent, a steam organ and a ringmaster
called Madame Sprocket, who runs the show to the second. She is computerising the bill of
fare, and she wants one program that handles every act in the ring, whatever kind of act it
is.

The package has four modules:

- `span`, a span of time in the ring, counted in whole seconds,
- `acrobat`, a trapeze act,
- `lion`, a lion-taming act,
- `act`, the interface `Act` that every act satisfies, and functions that work on any act.

The functions are all declared, with `todo` bodies. The signatures are already right, so the
types already satisfy their interfaces: your job is to make the functions do what they say.

## 1. Show a span

Write `span::show`, which writes a span as minutes, a colon and two digits of seconds. Once
it works, a span can be interpolated: `"{length}"`.

```text
span::from_seconds(125)   // shows as "2:05"
span::from_seconds(59)    // shows as "0:59"
```

## 2. Add and compare spans

Write `span::add` and `span::compare`. They make `Span` satisfy `ops::Add` and
`ops::Compare`, so `+`, `<` and `>` work on spans, and so do `list::sum` and `list::sort`.

## 3. The acts

Each act satisfies `act::Act`: it can show itself, it has a length, and it has a thrill
rating that the ringmaster uses to order the bill.

An **acrobat** performs a number of flips:

- it shows as `Zara, 3 flips`, or `Zara, 3 flips without a net` when there is no net,
  and `1 flip` for a single flip,
- it lasts one minute, plus 20 seconds per flip,
- its thrill is 2 per flip, doubled without a net.

A **lion act** is a tamer with some lions:

- it shows as `Bruno and 2 lions`, or `Bruno and 1 lion`,
- it lasts three minutes per lion,
- its thrill is 10 per lion.

## 4. Any act at all

In the module `act`, write two functions that work for any type of act, through the bound
`A: Act`:

- `total_length`, the length of all the acts together,
- `headliner`, the most thrilling act, or `None` for no acts. When several acts are equally
  thrilling, the first of them headlines.

## 5. The bill

On the night, acrobats and lion acts share the ring, so the bill is a `List<dyn Act>`. Write:

- `programme`, which gives one line per act, numbered from 1, with the act and its length:

  ```text
  1. Zara, 3 flips (2:00)
  2. Bruno and 2 lions (6:00)
  ```

- `fits`, which tells whether all the acts of a bill fit in a slot of the evening, that is,
  whether their total length is at most the slot's length.

A `dyn Act` satisfies `Act` itself, so the functions of task 4 work on a bill too.
