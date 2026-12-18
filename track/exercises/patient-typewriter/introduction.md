# Values, memory and handles

You have built lists, records and maps for a while now, and never once changed one. This
lesson looks at why that is, what it costs, and the one kind of value that does refer to
something that changes: a **handle**.

## Every value is immutable

No Cheby value ever changes after it is made. A function that "adds" to a list returns a new
list, and a record update returns a new record. The old value is still there, exactly as it
was, for anyone who holds it:

```cheby
import std::list

pub type Recipe {
  name: String,
  steps: List<String>,
}

test "old values stay as they were" {
  let soup = Recipe { name: "soup", steps: ["chop", "boil"] }
  let better = Recipe { ..soup, steps: list::push(soup.steps, "season") }
  assert soup.steps == ["chop", "boil"]
  assert better.steps == ["chop", "boil", "season"]
  assert better.name == "soup"
}
```

`Recipe { ..soup, steps: … }` builds a copy of `soup` with `steps` replaced. Nothing that
holds `soup` can be surprised by the change, because there was none.

## Sharing is free, and invisible

If every change made a full copy, immutability would be slow. But a change copies very
little. Lists, maps and sets are **persistent** data structures: a new version shares with
the old one every part that did not change. `list::push(steps, "season")` does not copy the
whole list. A record update copies only the record's own fields, not the values they point
to.

Because nothing changes, sharing can never be noticed. Two names for one value behave
exactly like two copies. That is why you can keep a thousand old versions of a document for
an undo button and pay only for the differences between them.

Cheby also has no way to ask whether two names refer to "the same" value in memory. `==`
always compares contents, field by field:

```cheby
import std::list

test "equality looks at contents" {
  let a = [1, 2, 3]
  let b = list::append([1, 2], [3])
  assert a == b
}
```

## Who frees the memory

Natively, every value on the heap carries a count of the references to it. The compiler
adds and removes references exactly, so a value is freed as soon as its last reference
goes, with no garbage collector and no pauses. A binding lets go of its value right after
its last use, not at the end of its block.

The counts also let Cheby cheat, safely. When a value has exactly one reference and the
code builds a new value from it, the old memory can be reused in place. `map::insert` on a
map that nothing else holds updates it in place, and so does a record update of a record
that is not used afterwards. You write code as if everything were copied, and the compiler
makes it as fast as mutation wherever it can prove nobody would notice.

In JavaScript, where this playground runs, the JavaScript engine's garbage collector frees
ordinary values instead. Since nothing changes and nothing can be compared by identity, a
program cannot tell the difference.

## Handles

Some values stand for something outside the program's data: an open file, a network
connection, a channel between fibers, a hash that is being computed. These are **handles**.
A handle is a small value that refers to a resource held by the runtime or by the host.

Handles follow a few rules of their own:

- **They cannot be compared or hashed.** Comparing two files' contents would mean reading
  them, and comparing them by identity is not possible in Cheby. So `==` on a handle, or on
  a record or list that contains one, panics. The compiler warns when it can see such a
  comparison.
- **They cannot be put in a constant.** A constant is computed while the program compiles,
  when no file or connection can exist.
- **They print as a placeholder.** `{h:?}` shows the type's name, such as `<Hasher>`.
- **They close at their last use.** A handle type has a drop function that releases the
  resource. It runs exactly once, as soon as the last reference to the handle goes, on
  every target, JavaScript included. A file closes right after the last line that uses it,
  and a channel closes when its last sender is gone.

A record may hold a handle. The record is then released at its last use, and the handle
with it, if nothing else holds the handle.

## A handle in the standard library: `digest::Hasher`

`std::digest` can hash data that arrives in pieces. `digest::new(algorithm)` gives a
`Hasher`, `digest::update` feeds it more bytes, and `digest::finish` gives the hash of
everything fed so far:

```cheby
import std::bytes
import std::digest

test "hashing in pieces gives the hash of the whole" {
  let start = digest::new(digest::Sha256)
  let half = digest::update(start, bytes::from_string("hello "))
  let whole = digest::update(half, bytes::from_string("world"))
  let at_once = digest::hash(digest::Sha256, bytes::from_string("hello world"))
  assert digest::finish(whole) == at_once
  let nothing = digest::hash(digest::Sha256, bytes::new())
  assert digest::finish(start) == nothing
  assert "{start:?}" == "<Hasher>"
}
```

A `Hasher` is a handle: its state lives in the host's hashing library, so it cannot be
compared with `==` or stored in a constant. But like every value it behaves as if it never
changed. `digest::update(start, …)` returns a new hasher, and `start` still stands for a
hasher that has read nothing, which is why the second assertion holds. Behind the scenes
the runtime updates the hash in place when nothing else holds the old hasher, and copies its
state when something does.

When you need to know whether two values that hold handles are alike, compare what they
let you observe instead, such as the hash that `finish` gives.

## Summary

- Every value is immutable. Updates build new values, and old ones stay valid.
- Lists, maps and sets share structure between versions, so keeping old versions is cheap.
- `==` compares contents. There is no identity to compare.
- Natively, memory is reference counted and freed at a value's last use, and unshared values
  are updated in place. In JavaScript the engine's garbage collector frees them.
- A handle refers to a resource outside the program's data. It cannot be compared, hashed or
  stored in a constant, prints as a placeholder, and its resource is released when its last
  reference goes.
- `digest::Hasher` is a handle that still behaves like a value: `update` returns a new hasher.
