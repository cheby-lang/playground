# Documentation examples

Code is read far more often than it is written, and the first thing a reader
looks for is an example. In Cheby an example in the documentation is not just
text: `cheby test` compiles and runs it, so it fails the moment it stops
being true. This lesson shows how to write documentation, and examples that
keep it honest.

## Doc comments

A comment that starts with `///` documents the item below it, and one that
starts with `//!` documents the module it is in. Both are Markdown:

```cheby
//! Prices in the shop of a clockmaker.

/// The price in pennies of a clock with `hands` hands.
///
/// A clock always has its hour and minute hands. Each extra hand, such as a
/// second hand, costs 150 pennies more.
pub fn clock_price(hands: Int) -> Int {
  900 + (hands - 2) * 150
}
```

The first sentence of a doc comment is its summary, which lists of items show
on their own, so make it say what the item is or does. More paragraphs can
follow for the details.

`cheby doc` reads these comments back. `cheby doc clocks::clock_price` prints
the signature and the comment of one item, just as `cheby doc list::map` does
for the standard library, and `cheby doc` with no argument writes HTML pages
of every `pub` item of the package. Every `pub` item deserves a doc comment:
it is the part of your code that other people use without reading its body.

## Examples that run

A fenced code block tagged `cheby` inside a doc comment is an **example**:

````cheby
//! Prices in the shop of a clockmaker.

/// The price in pennies of a clock with `hands` hands.
///
/// ```cheby
/// assert script::clock_price(2) == 900
/// assert script::clock_price(3) == 1050
/// ```
pub fn clock_price(hands: Int) -> Int {
  900 + (hands - 2) * 150
}
````

`cheby test` runs it with the package's tests, under the name of the item it
documents:

```text
test clocks "doc clock_price" ... ok
```

A second example of the same item is `doc clock_price 2`, and an example in
the module's `//!` comment is just `doc`. When an example fails, the report
points at its line in the doc comment.

## What an example can see

Each example is compiled as a module of its own, outside the module it
documents. So:

- It already imports the documented module, and names its items through it:
  `clocks::clock_price` for a module `src/clocks.cheby`. In the root module,
  `src/main.cheby`, that name is the package's name. In a lone file it is
  `script`, as above.
- It imports everything else it uses, at its top, as any module does.
- It sees what another module of the package sees: everything except `priv`
  items.
- Its imports and items come first. The rest is the body of a test, so it ends
  with `Nil` or a `Result`. Use `assert` to show results, and `let _ =` for
  a value you do not need.

````cheby
//! Prices in the shop of a clockmaker.

import std::list

/// The total price in pennies of `clocks`, given by their numbers of hands.
///
/// ```cheby
/// import std::list
///
/// let shelf = list::repeat(2, 3)
/// assert script::total(shelf) == 2700
/// assert script::total([]) == 0
/// ```
pub fn total(clocks: List<Int>) -> Int {
  list::fold(clocks, 0, fn(sum, hands) { sum + 900 + (hands - 2) * 150 })
}
````

## Examples that should fail

An example can show what does not work, too. A word after `cheby` in the tag
says what to expect:

| Tag                        | What `cheby test` does                 |
| -------------------------- | -------------------------------------- |
| `cheby`                    | compiles and runs it, and it must pass |
| `cheby should_panic`       | runs it, and it must panic             |
| `cheby compile_fail`       | compiles it, and it must not compile   |
| `cheby no_run`             | compiles it but does not run it        |
| `cheby ignore`             | does nothing with it                   |
| `cheby js`, `cheby native` | runs it only on that target            |

````cheby
//! Winding the clocks of the shop.

/// The turns of the key that wind a clock for `days` days. It panics when
/// `days` is negative.
///
/// ```cheby
/// assert script::turns(8) == 16
/// ```
///
/// ```cheby should_panic
/// let _ = script::turns(-1)
/// ```
///
/// A day is a whole number, never a `Float`:
///
/// ```cheby compile_fail
/// let _ = script::turns(1.5)
/// ```
pub fn turns(days: Int) -> Int {
  case days < 0 {
    True => panic as "a clock cannot be wound for {days} days"
    False => days * 2
  }
}
````

`should_panic` documents a panic that a caller must avoid. `compile_fail`
documents a mistake that the type checker catches for you. `no_run` suits an
example that would wait forever or need the outside world, such as a server.

A block that is not Cheby at all, such as output or a file format, takes
another tag, such as `text`, and is never run.

## Examples and tests

Examples and `test` blocks do different jobs. An example teaches: it shows
the common case and maybe one surprise, and a reader should take it in at a
glance. A test checks: it covers edges and errors, many of which would only
clutter the documentation. Write both. Since `cheby test` runs both, a
change that breaks the documented behaviour can never go unnoticed.

## Summary

- `///` documents the item below it and `//!` the module. Both are Markdown,
  and `cheby doc` shows them.
- A block tagged `cheby` in a doc comment is an example that `cheby test`
  runs, named `doc <item>`, `doc <item> 2` and so on.
- An example is a module of its own that imports the documented module and
  sees no `priv` item. It ends with `Nil` or a `Result`.
- `should_panic`, `compile_fail`, `no_run`, `ignore`, `js` and `native` say
  what to expect. Other code blocks take another tag, such as `text`.
