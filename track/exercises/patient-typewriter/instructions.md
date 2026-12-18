# Instructions

Odile Ferrand writes detective novels on a typewriter she found in a junk shop in Lyon. It
is a patient machine: it remembers every draft she has ever typed, and it can step back and
forth through them as often as she likes. The secret, it turns out, is a little Cheby
program in its ribbon spool. You have been asked to rewrite it.

The types are in `src/typewriter.cheby`:

- a `Page` has a title and its lines,
- a `History` holds the `present` page, the `past` pages, newest first, and the `future`
  pages that an undo stepped back from, nearest first,
- a `Notary` holds a `digest::Hasher` and the number of pages it has stamped.

## 1. Type on a page

Write `type_line`, which adds a line at the end of a page, and `retitle`, which gives a page
a new title. Both return a new page and leave the old one as it was.

## 2. Remember every draft

Write `start`, which begins a history with one page and nothing in the past or the future.

Then write `edit`, which applies a change to the present page. The old present page goes to
the front of the past, and the future is forgotten, because a new edit starts a new future.

## 3. Step through time

Write `undo`, which steps back to the newest page of the past, and `redo`, which steps forward
to the nearest page of the future. The page you step away from goes to the front of the
other list. When there is nothing to step to, the history stays as it is.

## 4. See the whole timeline

Write `timeline`, which lists every page of a history in order: the past from the oldest,
then the present, then the future from the nearest.

## 5. Notarise the drafts

Odile's publisher wants proof of when each draft existed. A notary takes the SHA-256
hash of the drafts it is shown.

- `notary` gives a notary that has seen nothing.
- `stamp` shows the notary a page: it feeds the hasher the page's title and then each of its
  lines, with a line feed `"\n"` after the title and after every line, and counts one more
  stamped page.
- `seal` gives the hex text of the hash of everything the notary has been shown.

A notary holds a handle, so it cannot be compared with `==`. Write `same_seal`, which tells
whether two notaries have been shown the same text, by comparing what they can tell you.
