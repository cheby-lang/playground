# Clockwork Calculator

The airship _Marigold_ navigates by sums: fuel against wind, ballast against
altitude, sandwiches against crew. Its navigator, Captain Ottoline Fairweather,
does them on a clockwork calculator with fifteen brass wheels and a typewriter
keyboard. One morning over the Alps it printed `9` for `1 + 2 * 3`, and the
captain wants a new one before lunch.

You build it in three modules, as the old one was built:

| Module       | Part of the machine | Turns                                 |
| ------------ | ------------------- | ------------------------------------- |
| `lexer`      | the keyboard        | text into tokens                      |
| `parser`     | the gears           | tokens into an expression             |
| `calculator` | the wheels          | an expression into a number, and back |

## The keyboard

`lexer::tokenize` turns the typed text into a list of `Lexeme`s. A `Lexeme`
is a `Token` and the column where it starts, counting from 1. The keys are
the digits, `+ - * / % ( )` and the space bar. Spaces only separate tokens.

- A number is a run of digits, `Number(n)`. It has at most `max_digits`
  digits, which is 15: a longer one is
  `Err("number too long at column <c>")`, at the column of its first digit.
- Any other character is `Err("unexpected <char> at column <c>")`.

`lexer::symbol` writes a token as it is typed, such as `"+"` or `"42"`.

## The gears

`parser::parse` turns the lexemes into an `Expr`:

- `*`, `/` and `%` bind more tightly than `+` and `-`, so `1 + 2 * 3` is
  `Add(Num(1), Mul(Num(2), Num(3)))`.
- Operators of one level group from the left: `8 - 4 - 2` is
  `Sub(Sub(Num(8), Num(4)), Num(2))`.
- Parentheses group first.
- A minus sign where a number could start negates what follows it, so
  `2 * -3` is `Mul(Num(2), Neg(Num(3)))` and `-2 * 3` is
  `Mul(Neg(Num(2)), Num(3))`. Signs can repeat: `--5`.

When the lexemes run out where more is needed, the error is
`"unexpected end"`. A lexeme where it does not fit is
`"unexpected <symbol> at column <c>"`. That includes a lexeme left over after
a whole expression, such as the second `)` of `(1 + 2))`.

## The wheels

`calculator::evaluate` works out an expression, the left side of an operator
before the right side, and stops at the first problem:

- `/` divides and rounds toward zero, and `%` is the remainder that goes with
  it, as Cheby's own `/` and `%` do. Dividing by zero is
  `Err("division by zero")`.
- The wheels hold numbers from `-limit` to `limit`, which is
  999,999,999,999,999. A step whose result is outside that range is
  `Err("overflow")`. Mind the multiplication: the product of two
  fifteen-digit numbers does not even fit in an `Int` on JavaScript, so find
  out whether it would overflow before you multiply.

`calculator::calculate` takes the typed text through all three parts.

## The printer

The new calculator also prints what it was given. `calculator::show` writes an
expression back as text, with a space on each side of every operator, a minus
sign directly before what it negates, and only the parentheses that are needed
to read it back as the same expression:

```text
(1 + 2) * 3     8 - 4 - 2     8 - (4 - 2)     -(1 * 2)     2 * -3
```

The tests check that the keyboard and the gears turn whatever `show` prints
back into the same expression.
