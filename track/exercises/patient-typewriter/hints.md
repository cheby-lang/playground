# Hints

## General

- Build new records with an update, `Page { ..page, title }`, and never worry about the old
  one: it cannot change.

## Task 1

- `cheby doc list::push` adds an element at the end of a list.

## Task 2

- `History { past: [history.present, ..history.past], present: …, future: [] }` builds the
  new history.

## Task 3

- Match on `history.past` with `[newest, ..older]` and `[]`.

## Task 4

- `cheby doc list::reverse` and `cheby doc list::append`.

## Task 5

- `cheby doc digest::new`, `cheby doc digest::update` and `cheby doc digest::finish`.
- `bytes::from_string` turns each piece of text into bytes. `list::fold` over the lines can
  feed them one by one.
- `hex::encode` writes the hash as text.
- Two notaries were shown the same text when their seals are equal.
