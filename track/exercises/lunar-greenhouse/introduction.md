# Modules

Until now each of your programs fit in one file. Real programs outgrow that
quickly. A bakery's software has recipes, an oven timer and a till, and each
part is easier to read, test and change when it sits apart from the others. In
Cheby the unit for that is the **module**, and the unit that holds modules is
the **package**.

## A file is a module

A package is a directory with a `cheby.toml` file and a `src/` directory.
Every `.cheby` file under `src/` is a module, and where the file sits gives
the module its path:

| File                   | Module path               |
| ---------------------- | ------------------------- |
| `src/main.cheby`       | `bakery`, the root module |
| `src/recipes.cheby`    | `bakery::recipes`         |
| `src/oven/timer.cheby` | `bakery::oven::timer`     |

The first segment is the package's `name` from `cheby.toml`, here `bakery`.
There is no `mod` declaration to write: the files on disk are the modules. So
a file name must be a valid lower-case identifier: `oven_timer.cheby` is a
module, `oven-timer.cheby` is an error.

Each module starts with a `//!` comment that says what the module is for.

## Importing a module

Here is a module of recipes, in `src/recipes.cheby`:

```cheby
//! The recipes of the bakery.

/// The grams of flour that `loaves` loaves of bread need.
pub fn flour_for(loaves: Int) -> Int {
  loaves * 500
}
```

And here is the root module, `src/main.cheby`, which uses it:

```cheby
//! The bakery's morning plan.

import std::io

import bakery::recipes

fn main() {
  let grams = recipes::flour_for(3)
  io::println("{grams} g of flour")
}
```

`import bakery::recipes` makes the module available under the last segment
of its path, `recipes`, and you name its items as `recipes::flour_for`. That
is the form you already know from `list::map` and `io::println`: `std` is a
package too, the one that comes with the compiler.

Two other forms of import are useful now and then:

```cheby
//! Two more forms of import.

import std::list::{map}
import std::string as text

fn shout_all(words: List<String>) -> List<String> {
  map(words, text::uppercase)
}

test "every word is shouted" {
  assert shout_all(["bread", "buns"]) == ["BREAD", "BUNS"]
}
```

- `import std::string as text` gives the module another name, which helps
  when two modules end in the same segment.
- `import std::list::{map}` brings the item `map` into scope, to be written
  without its module. It does not bring `list` itself. Importing a type this
  way, as in `import bakery::recipes::{Recipe}`, brings the type and its
  constructor. Use item imports for types and for a few names you use
  everywhere. Elsewhere, a qualified `list::map` says where a function comes
  from, which helps the reader.

An imported module's name is a name like any other, and Cheby never lets a name
be bound twice. After `import bakery::recipes`, the line
`let recipes = …` is an error. Name the binding `todays_recipes` instead.

## Where imports go

All imports come before the first item of the module, in up to three blocks
with a blank line between them:

1. the standard library's, `std::…`,
2. those of other packages your package depends on,
3. your own package's modules.

Inside each block the imports are sorted by path. You never need to sort them
by hand: `cheby fmt` and `cheby check --fix` put them in order, and
`cheby check` warns about an import that is out of place or unused.

## Who can see what

Every item, whether a function, a type or a constant, has one of three levels of
visibility:

| Declaration      | Visible to                       |
| ---------------- | -------------------------------- |
| `priv fn helper` | its own module only              |
| `fn helper`      | every module of the same package |
| `pub fn helper`  | every module of every package    |

With no keyword an item is **package-visible**: every module of your package
can use it, and other packages cannot. `priv` keeps an item inside its module,
and `pub` publishes it to the packages that depend on yours.

```cheby
//! The oven, which bakes at one temperature at a time.

/// The temperature for `bread`, in degrees.
pub fn temperature(bread: String) -> Int {
  case is_sourdough(bread) {
    True => 250
    False => 220
  }
}

/// Only this module needs to know how to recognise a sourdough.
priv fn is_sourdough(bread: String) -> Bool {
  bread == "sourdough" || bread == "rye sourdough"
}

test "a sourdough bakes hotter" {
  assert temperature("sourdough") == 250
  assert temperature("baguette") == 220
}
```

A `test` block sees everything in its module, `priv` items included. Another
module that writes `oven::is_sourdough(…)` gets a compile error.

Choose the smallest level that works. `priv` tells the reader that nothing
outside the module depends on the item, so it is safe to change. Cheby also
warns about an unused `priv` item, and about a package-visible item that no
module of the package uses, which finds dead code for you. A `pub` item
never gets this warning, because some other package may use it.

The level of a type also covers its constructors and fields:

- A `priv type` can be built, matched and read only in its own module.
- A package-visible `type` can be built, matched and read by every module of
  the package.
- A `pub type` can be named by other packages, but they can only pass its
  values around, unless it is a `pub exposed type`, whose constructors and
  fields they can use too.

A signature must not mention a type that is less visible than the item. A
`pub fn` that returns a package-visible type is an error, because another
package could call the function but could not name what it returns.

## No cycles

Two modules must not import each other, directly or through other modules.
When `recipes` needs the oven and the oven needs the recipes, the part that
they share belongs in a third module that both import. A compile error lists
the modules of a cycle.

## A module per concern

Split a program where its concerns split:

- A type lives in the module that knows its rules, with the functions that
  build and check it. Other modules get their values of the type from those
  functions.
- A module's name says what it is about, so its items need not repeat it:
  `recipes::flour_for`, not `recipes::recipe_flour_for`.
- Helpers that only one module needs are `priv`.
- Code that reads text, code that decides and code that prints often belong in
  different modules.

## Summary

- A package is `cheby.toml` and `src/`. Each `.cheby` file under `src/` is a
  module, whose path starts with the package's name. `src/main.cheby` is the
  root module.
- `import pkg::module` lets you write `module::item`. `as` renames the
  module, and `::{item}` imports single items.
- Imports come first, in up to three sorted blocks: `std`, other packages,
  your own. `cheby fmt` sorts them.
- `priv` is one module, no keyword is the whole package, and `pub` is every
  package. `exposed` shows a `pub` type's constructors and fields to other
  packages.
- Modules cannot import each other in a cycle.
