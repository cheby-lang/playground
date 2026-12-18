# Hints

## General

- Each module imports what it uses from the others, in the last block of its
  imports: `import clockwork_calculator::lexer`, and item imports such as
  `import clockwork_calculator::lexer::{Lexeme, Plus}` for the constructors
  you match on.
- The keyboard can walk `string::to_code_points(text)` with a recursive
  function that carries the column and the lexemes found so far.
  `list::split_while` takes the digits of a number in one go.
- The gears are easiest as one function per level, each returning the
  expression it read and the lexemes after it: sums call products, products
  call signs, signs call atoms, and an atom in parentheses calls sums again. A
  type alias, `type Parsed = Result<(Expr, List<Lexeme>), String>`, keeps the
  signatures short.
- A record pattern can leave fields out: `[Lexeme { token: Plus, .. }, ..rest]`.
- To group from the left, read one operand, then loop: while the next lexeme is
  an operator of the level, read another operand and combine.
- In `evaluate`, a helper that evaluates both sides with
  `use x <- result::try(…)` keeps the arms short.
- Before multiplying, `int::abs(y) > limit / int::abs(x)` tells whether the
  product would be too large, for any `x` that is not zero.
- For `show`, give each kind of expression a level: sums 1, products 2,
  numbers and signs 3. The left side of an operator needs parentheses when its
  level is lower than the operator's. The right side needs them also when the
  levels are equal. A negated expression needs them whenever its level is
  below 3.
