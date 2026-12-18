# Hints

## Task 1

- `context::key(default)` makes a key with a default.
- Look up `cheby doc context::key_without_default`. Its key's type is
  `Key<Option<String>>`, which the stub already declares.

## Task 2

- `context::get(language)` and `context::get(visitor)` read the keys.
- A `case` on a `String` can match literal strings, with `_` for the rest.
- Bind the word and the name with `let`, then interpolate them.

## Task 3

- `use <- context::provide(key, value)` provides a value for the rest of the
  block. Two of them, one after the other, provide both keys.
- `[first, ..rest]` puts the greeting in front of the list of cards.

## Task 4

- Provide the language before you open the scope: the fibers copy the context
  of the code that spawns them.
- Inside each fiber, provide the visitor around `greeting`. `provide` takes the
  body as its last argument, so `context::provide(visitor, Some(name), greeting)`
  is a whole call.
- Spawn every fiber before you join any of them.

## Task 5

- `context::capture()` takes the context of the moment as a value.
- The returned function runs the greeting under that value with
  `context::with`.
