# Instructions

On the boardwalk of Saltmere, between the ice-cream stand and the pier, is
Lumen & Co., a workshop that bends glass tubes into glowing signs. Marisol,
who runs it, takes orders on scraps of paper. Help her turn them into signs.

## 1. Greet the customers

The door of the shop has a sign of its own. Write `greeting`, which takes
the name of a shop and returns the text of its door sign: `Welcome to`, the
name and `!`.

```text
signs::greeting("Lumen & Co.")
// => "Welcome to Lumen & Co.!"
```

## 2. Price the letters

Each letter of a sign is a bent tube and costs `coins_per_letter` coins.
Spaces are gaps between tubes, so they are free. Write `letter_cost`, which
returns the price of a text.

```text
signs::letter_cost("EAT HERE")
// => 28
```

## 3. Make it glow

Neon looks best in capitals, and the scraps of paper often have stray spaces
around the words. Write `glow`, which removes the spaces, tabs and line
breaks at both ends of a text and puts it in upper case.

```text
signs::glow("  open late ")
// => "OPEN LATE"
```

## 4. Frame the sign

Every sign gets a frame: a border line, the text between `| ` and ` |`, and
another border line. A border is a `+`, then as many `-` as the middle line
has characters between its two `|`, and a final `+`. Write `framed`, which
returns the three lines joined by line breaks.

```text
+------+
| OPEN |
+------+
```

```text
signs::framed("OPEN")
// => "+------+\n| OPEN |\n+------+"
```

## 5. Write the work order

The glassblower in the back reads a work order for every sign. Write
`work_order`, which returns `Order: `, then the debug text of the sign's
text, then ` x` and the number of copies. The debug text keeps the quotes,
so the spaces and quotes of the text are never in doubt.

```text
signs::work_order("OPEN", 3)
// => "Order: \"OPEN\" x3"
```
