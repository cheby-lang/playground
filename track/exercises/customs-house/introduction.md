# Capabilities

Suppose you find a package that trims text, and you put it into your program. Would you expect
it to read your files? To open a connection to a computer on the other side of the world? Most
languages leave you to hope. In Cheby a package has to say so.

## What a package may reach

A program can do sums and build lists all day without touching anything outside itself. To reach
outside, it needs a **capability**, and there are seven:

| Capability    | What the package's code may do                  |
| ------------- | ----------------------------------------------- |
| `file-read`   | open a file for reading, or list a directory    |
| `file-write`  | create, change or remove files                  |
| `net-connect` | open a connection to another computer           |
| `net-listen`  | wait for connections                            |
| `process`     | start another program                           |
| `env`         | read an environment variable                    |
| `foreign`     | call code that is not Cheby, such as JavaScript |

A package declares the ones that its own code uses in `cheby.toml`, the file that also holds its
name:

```toml
name = "weather_station"
version = "0.1.0"
capabilities = ["env", "net-connect"]
```

Whoever wants to use `weather_station` reads that one line and knows what to expect.

Printing, reading what somebody types, the clock, random numbers and the program's arguments
need no capability. That is why you have not met them until now.

## The compiler checks the list

An **environment variable** is a named piece of text that a program gets from whoever starts it.
`env::get` reads one, and gives `None` when nobody set it:

```cheby
import std::env

/// The town whose weather the station shows.
pub fn town() -> String {
  case env::get("STATION_TOWN") {
    Some(name) => name
    None => "Fogholm"
  }
}
```

In a package whose list is empty, this does not compile:

```text
error[E0086]: `env::get` needs the capability `env`, which this package does not declare
```

The help below the error gives the line to write into `cheby.toml`. In the docs, the entry of
`env::get` names its capability too.

The check is about names. As soon as your code names a function that needs a capability, whether
it calls the function, puts it in a pipeline or passes it on as a value, the package has to
declare it.

The list may not be too long either. A capability that nothing in the package uses is a warning,
so the list stays true.

## Tests may reach further

A `test` block needs no capability. Tests are not part of what you ship, so they may read a file
or a variable freely:

```cheby
import std::env

test "nobody has set this one" {
  assert env::get("A_VARIABLE_THAT_NOBODY_SETS") == None
}
```

A function outside the test block is the package's code, also when only tests call it.

## Take it from the caller

There is often a way to need less. Only functions that reach out **by themselves** need a
capability, such as one that opens a file from its name. A function that works with what it is
given needs none, whatever that is:

```cheby
/// The town whose weather the station shows, asked of `lookup`.
pub fn town_from(lookup: fn(String) -> Option<String>) -> String {
  case lookup("STATION_TOWN") {
    Some(name) => name
    None => "Fogholm"
  }
}

test "the town comes from the caller" {
  assert town_from(fn(_) { Some("Tindermoor") }) == "Tindermoor"
  assert town_from(fn(_) { None }) == "Fogholm"
}
```

The program that calls `town_from(env::get)` names `env::get`, so that program declares `env`. The
package with `town_from` declares nothing. It is also easier to test, since a test hands it any
answer it likes.

## Packages of other people

When your program uses a package from the internet, it also has to **grant** that package its
capabilities, in the table `[grants]` of your own `cheby.toml`. If the package suddenly wants one
more in its next version, your build stops until you have looked at it and agreed.

## What this page can give

Your program runs in a browser here, and a browser has no files for it, starts no programs and
waits for no connections. A package that declares `file-read` compiles all the same. When it runs,
`file::open` gives an `Err`, for which `io::is_unsupported` is `True`. Environment variables work:
in the playground, the Input tab sets them.

## Summary

- A package declares in `cheby.toml` what its own code reaches outside the program:
  `capabilities = ["env"]`.
- Naming a function that needs a capability the package does not declare is a compile error. A
  capability that nothing needs is a warning.
- `test` blocks need none, and neither do printing, the clock and random numbers.
- A function that takes what it needs from its caller needs no capability, and is easier to test.
- A program grants the packages that it uses their capabilities.
