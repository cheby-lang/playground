# Instructions

The Museum of Curious Machines has a new audio guide. Every visitor gets a
headset, and the guide talks to them in their own language and by their own
name. The trouble is that the guide's code is old and deep: the function that
shows a room's card is called from twenty places, and nobody wants to pass the
language and the name through all of them.

So the guide keeps both in the context.

## 1. The keys

Define the two keys of the guide, which the stub declares with placeholder
values:

- `language`, a `context::Key<String>` whose default is `"en"`,
- `visitor`, a key without a default, for the visitor's name.

`room_card` already reads `language`.

## 2. The greeting

Write `greeting`. It greets the visitor in context, in the language in
context:

| Language | Greeting     |
| -------- | ------------ |
| `en`     | `Welcome`    |
| `fr`     | `Bienvenue`  |
| `es`     | `Bienvenido` |
| `de`     | `Willkommen` |

Any other language gets the English greeting. The greeting is followed by
`, `, the visitor's name and `!`. A visitor whose name the guide does not
know is called `guest`.

```text
greeting()  // with language "fr" and visitor Some("Ada") provided
// => "Bienvenue, Ada!"
greeting()  // with nothing provided
// => "Welcome, guest!"
```

## 3. A tour

Write `tour`. It takes the visitor's name, their language and the rooms they
visit, and returns what the headset says: the greeting, then the card of each
room, in order. When the tour is over, the guide is back to whatever was in
context before.

```text
tour("Ada", "fr", ["Hall of Gears", "Steam Vault"])
// => ["Bienvenue, Ada!", "[fr] Hall of Gears", "[fr] Steam Vault"]
```

## 4. A group tour

School groups share a language, and every child has a headset of their own.
Write `group_tour`. It provides the group's language once, then greets every
visitor of `names` on a fiber of their own, and returns the greetings in the
order of `names`.

```text
group_tour("es", ["Ada", "Bo"])
// => Ok(["Bienvenido, Ada!", "Bienvenido, Bo!"])
```

## 5. A bookmark

A visitor can press a button to save the greeting and hear it again at the
exit, by which time the headset may be on someone else. Write `bookmark`. It
returns a function that, whenever and wherever it is called, gives the greeting
for the language and the visitor that were in context when `bookmark` was
called.

```text
let replay = bookmark()  // with language "de" and visitor Some("Kai") provided
replay()                 // later, with nothing provided
// => "Willkommen, Kai!"
```
