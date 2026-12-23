# JavaScript interop

Every Cheby package builds for two targets: **native** code, for a computer's
own processor, and **JavaScript**, for Node, Bun and browsers. This page runs
your code as JavaScript, in your browser. Most code never notices the
difference. Sometimes, though, you want something that only JavaScript has: a
browser's clock, a JavaScript library, a web API. Then you write a **foreign
function**, whose body is JavaScript.

## A foreign function

A foreign function has a Cheby signature and an `@external` attribute that
names a JavaScript file and one of its exports:

```cheby
//! The lamp of the Kestrel Point lighthouse, which blinks words in Morse code.

import std::string

/// `word` in capitals, as the lamp blinks it.
@external(js, "./signal.mjs", "shout")
pub fn shout(word: String) -> String {
  string::uppercase(word)
}

test "a word is blinked in capitals" {
  assert shout("fog") == "FOG"
}
```

```js
// src/signal.mjs
export const shout = (word) => word.toUpperCase();
```

- `@external(js, "./signal.mjs", "shout")` says: on JavaScript, call the
  export `shout` of the file `signal.mjs`. The path is relative to the module,
  so the file sits next to it in `src/`, and it ends in `.mjs`, as a
  JavaScript module does.
- The body is what runs on **native**, where there is no JavaScript. So the
  function has two implementations, one per target, and they must agree. A test
  that passes on both targets checks that they do: `cheby test` runs native,
  `cheby test --target js` runs JavaScript.

Callers see an ordinary function. Nothing at a call says which target runs it.

JavaScript can do anything that the page can do, so a package with a foreign function has to say
so. It declares the capability `foreign` in its `cheby.toml`, or it does not compile:

```toml
name = "kestrel_point"
version = "0.1.0"
capabilities = ["foreign"]
```

## Values across the border

The simple types cross as plain JavaScript values:

| Cheby                                    | JavaScript                                     |
| ---------------------------------------- | ---------------------------------------------- |
| `Int`, `Float`                           | a `number`                                     |
| `Bool`                                   | a `boolean`                                    |
| `String`                                 | a `string`                                     |
| `Nil`                                    | `undefined`                                    |
| `I64`, `U64`                             | a `BigInt`                                     |
| `List`, `Option`, `Result`               | made and read with the helpers of `cheby:ffi`  |
| a `Float` inside a `List` or an `Option` | made with `floatNew` and read with `floatGet`  |
| anything else                            | an opaque value to pass back, never to look in |

The helpers come from the module `cheby:ffi`, which the build provides:

| Helper                                                   | Does                                       |
| -------------------------------------------------------- | ------------------------------------------ |
| `some(v)`, `none()`, `optionGet(o)`                      | makes an `Option`, or reads its value      |
| `ok(v)`, `err(e)`, `resultIsOk(r)`, `resultGet(r)`       | makes a `Result`, or reads it              |
| `listNew(array)`, `listLength(list)`, `listGet(list, i)` | makes a `List` from an array, or reads one |
| `floatNew(x)`, `floatGet(v)`                             | a `Float` where the type is generic        |

Here they are at work:

```cheby
//! What the lighthouse keeper hears from the ships.

import std::int
import std::list
import std::string

/// The longest of `calls`, or `None` when there are none.
@external(js, "./signal.mjs", "longest")
pub fn longest(calls: List<String>) -> Option<String> {
  list::fold(calls, None, fn(best, call) {
    case best {
      Some(kept) when string::length(kept) >= string::length(call) => Some(kept)
      _ => Some(call)
    }
  })
}

/// The bearing of a ship read from the radio, from 0 to 359 degrees.
@external(js, "./signal.mjs", "bearing")
pub fn bearing(text: String) -> Result<Int, String> {
  case int::parse(text) {
    Ok(degrees) when degrees >= 0 && degrees < 360 => Ok(degrees)
    _ => Err("no bearing: {text}")
  }
}

/// The loudest of `signals`, in decibels.
@external(js, "./signal.mjs", "loudest")
pub fn loudest(signals: List<Float>) -> Option<Float> {
  list::max(signals)
}

test "the helpers agree on both targets" {
  assert longest(["Ahoy", "Mayday", "Hi"]) == Some("Mayday")
  assert longest([]) == None
  assert bearing("270") == Ok(270)
  assert bearing("north") == Err("no bearing: north")
  assert loudest([3.5, 12.25, 7.0]) == Some(12.25)
}
```

```js
// src/signal.mjs
import { err, floatGet, floatNew, listGet, listLength, none, ok, some } from "cheby:ffi";

export const longest = (calls) => {
  let best;
  for (let i = 0; i < listLength(calls); i++) {
    const call = listGet(calls, i);
    if (best === undefined || call.length > best.length) best = call;
  }
  return best === undefined ? none() : some(best);
};

export const bearing = (text) => {
  const degrees = Number(text);
  return /^[0-9]+$/.test(text) && degrees < 360 ? ok(degrees) : err(`no bearing: ${text}`);
};

export const loudest = (signals) => {
  let best;
  for (let i = 0; i < listLength(signals); i++) {
    const signal = floatGet(listGet(signals, i));
    if (best === undefined || signal > best) best = signal;
  }
  return best === undefined ? none() : some(floatNew(best));
};
```

Why `floatNew` for `loudest` but nothing for `bearing`? A `Float` that the
signature names directly, such as a parameter `x: Float`, is a plain number. A
`Float` inside a generic type, such as the element of a `List<Float>` or the
value of an `Option<Float>`, is stored differently, and the helpers convert
it. An `Int` is a number everywhere.

## Trust, and failures

Nothing checks what a JavaScript function returns. If its result does not fit
the signature, such as a fraction for an `Int` or a bare number where an
`Option` belongs, the program goes wrong later in ways that are hard to
trace. Keep foreign functions small, and test them on both targets.

When a JavaScript function throws, the calling fiber panics:

```text
panicked at src/lamp.cheby:7:8:
foreign function `shout` failed: the lamp is out
```

A panic is for bugs. For a failure that a caller should handle, such as text
that is not a bearing, return a `Result` built with `ok` and `err`.

## Promises and `@async`

JavaScript waits with promises. Mark a foreign function whose JavaScript
returns a `Promise` with `@async`. Its return type is the type of the value
that the promise resolves to:

```cheby
//! The tide table of the lighthouse, from a service that answers later.

/// The height of the tide at `hour`, in centimetres, from the tide service.
@external(js, "./signal.mjs", "tideAt")
@async
pub fn tide_at(hour: Int) -> Int {
  hour * 10
}

/// The date of the host's clock. A browser has a clock and native code needs none here, so
/// the function exists only on JavaScript.
@target(js)
@external(js, "./signal.mjs", "today")
pub fn today() -> String

test "the tide rises through the morning" {
  assert tide_at(3) == 30
  assert tide_at(6) == 60
}
```

```js
// src/signal.mjs
export const tideAt = async (hour) => {
  await new Promise((resolve) => setTimeout(resolve, 1));
  return hour * 10;
};

export const today = () => new Date().toISOString().slice(0, 10);
```

A call to `tide_at` looks like any other call. While the promise is pending,
the calling fiber waits and the others run, and the fiber resumes with the
value. A promise that rejects is a panic, as a throw is.

`today` has no body: it exists only on JavaScript, and `@target(js)` says so.
Code that calls it must be `@target(js)` too, and the compiler checks that.
`@target(native)` marks code that exists only on native, and a test can carry
either, to run on one target only.

## Callbacks and large numbers

- A Cheby function passed to JavaScript, such as a callback for a timer, runs
  in a fiber of its own when JavaScript calls it, and JavaScript gets
  `undefined` back. To get a result out of the callback, have it send the
  result through a channel.
- On JavaScript an `Int` must stay within ±(2^53 - 1), the range in which a
  JavaScript number is exact. Beyond it, arithmetic panics with
  `integer overflow`. Use `I64` or `std::bigint` for larger numbers.

## Summary

- `@external(js, "./file.mjs", "export")` binds a function to a JavaScript
  export. Its body runs on native, and both must agree. The package declares the capability
  `foreign`.
- `Int`, `Float`, `Bool` and `String` cross as plain values, and `Nil` as
  `undefined`. `List`, `Option` and `Result` go through the helpers of
  `cheby:ffi`, and a `Float` in a generic position through `floatNew` and
  `floatGet`.
- A throw is a panic. Return a `Result` for failures a caller handles.
- `@async` waits for a `Promise`. `@target(js)` and `@target(native)`
  restrict an item, or a test, to one target.
