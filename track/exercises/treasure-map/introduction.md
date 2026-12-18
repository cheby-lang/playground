# Blocks and bindings

In Cheby, almost everything is an expression with a value, and that includes
a pair of braces. This lesson shows how blocks work, how `let` names values
and takes them apart, and why a name can never be given twice.

## Blocks are expressions

A **block** is a list of statements between braces. It runs them in order,
and its value is the value of its last expression:

```cheby
fn floor_area(width: Int, depth: Int) -> Int {
  let room = {
    let w = width - 1
    let d = depth - 1
    w * d
  }
  room + 2
}

test "a block has the value of its last line" {
  assert floor_area(5, 4) == 14
}
```

The body of a function is a block too: that is why its last expression is
the result. An empty block, or one whose last statement is a `let`, has the
value `Nil`.

A block may stand wherever a value may, such as in an arm of a `case` that
needs a few steps:

```cheby
fn shipping(weight: Int) -> Int {
  case weight {
    w when w <= 2 => 5
    w => {
      let extra = w - 2
      5 + extra * 3
    }
  }
}

test "a block in an arm" {
  assert shipping(1) == 5
  assert shipping(4) == 11
}
```

## Scope

A name made by `let` can be used from the next line to the end of its block,
including inside the blocks nested in it. That stretch of code is the name's
**scope**. After the closing brace the name is gone:

```text
fn g() -> Int {
  let x = {
    let inner = 2
    inner * 2
  }
  inner
}

error[E0042]: cannot find value `inner` in this scope
```

Use blocks to keep helper names where they are needed: a reader then knows
that `inner` matters only inside that small block.

## One name, one value

Once a name is bound, it means the same value for the rest of its scope.
Cheby has no assignment, so a name cannot be changed, and it cannot be bound
a second time either:

```text
fn f(n: Int) -> Int {
  let total = n + 1
  let total = total * 2
  total
}

error[E0044]: `total` is already bound
  |
2 |   let total = n + 1
  |       ----- first bound here
3 |   let total = total * 2
  |       ^^^^^ bound again here
  |
  = help: give this binding a new name, such as `total_2`
```

The fix is a name that says what the new value is:

```cheby
fn price(base: Int) -> Int {
  let with_tax = base + base / 5
  let rounded = with_tax / 10 * 10
  rounded
}

test "a new name for every step" {
  assert price(100) == 120
  assert price(104) == 120
}
```

The rule covers every name that is visible: the parameters, the names of
enclosing blocks, the functions and constants of the module, and the modules
you import. After `import std::string`, `let string = …` is an error, and
so is a parameter named like a function of the module. Within a function,
each name always means one thing.

Names that are never visible at the same time do not clash: two arms of a
`case`, or two blocks side by side, may each bind an `n` of their own.

## Tuples

A **tuple** groups a few values into one, in parentheses. Its type lists the
types of its parts:

```cheby
fn min_and_max(a: Int, b: Int) -> (Int, Int) {
  case a < b {
    True => (a, b)
    False => (b, a)
  }
}

test "a function that returns two values" {
  assert min_and_max(9, 4) == (4, 9)
}
```

A tuple has no `.0` or `.1`. You take it apart with a pattern, which gives
each part a name.

## Patterns in `let`

`let` takes a pattern, not only a name, so it can take a tuple apart:

```cheby
fn spread(a: Int, b: Int) -> Int {
  let (low, high) = min_and_max(a, b)
  high - low
}

fn min_and_max(a: Int, b: Int) -> (Int, Int) {
  case a < b {
    True => (a, b)
    False => (b, a)
  }
}

test "taking a tuple apart" {
  assert spread(3, 10) == 7
  assert spread(10, 3) == 7
}
```

`_` skips a part you do not need:

```cheby
const crew: (String, Int, Int) = ("Marrow", 42, 7)

test "skipping a part" {
  let (captain, _, ships) = crew
  assert captain == "Marrow"
  assert ships == 7
}
```

A tuple suits two or three values that belong together for a moment. For
more, or for data with a meaning of its own, a later lesson shows records,
whose fields have names. Cheby even warns about a tuple inside a tuple type,
such as `(String, (Int, Int))`, for that reason.

A `let` pattern must fit every value of its type. A tuple pattern always
does. A literal pattern does not: `let 3 = n` is a compile error, because
`n` may be another number. Such patterns belong in a `case`.

## A type for a name

A `let` may name the type of its value after a colon. The type is rarely
needed, since Cheby works it out, but writing it documents the type and
makes the compiler check it:

```cheby
test "a let with a type" {
  let depth: Int = 3
  let flag: (String, Bool) = ("skull", True)
  let (word, _) = flag
  assert depth == 3
  assert word == "skull"
}
```

## Unused names

A name that is bound and never used is a warning, since it often hides a
mistake. When you leave a name unused on purpose, start it with `_`, or
write `_` alone:

```cheby
fn first_of(pair: (Int, Int)) -> Int {
  let (first, _second) = pair
  first
}

test "an unused part" {
  assert first_of((1, 2)) == 1
}
```

## Summary

- A block `{ … }` is an expression. Its value is its last expression.
- A `let` name is visible to the end of its block, and gone after it.
- A name is bound once. Every step of a calculation gets its own name, and a
  name never repeats a parameter, a function, a constant or a module.
- A tuple `(a, b)` groups values. Its type is written `(Int, String)`.
- `let (a, b) = pair` takes a tuple apart. `_` skips a part.
- `let name: Type = …` states the type.
- An unused name is a warning. Start it with `_` when that is intended.
