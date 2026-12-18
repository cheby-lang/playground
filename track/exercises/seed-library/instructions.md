# Instructions

The village of Little Fennick keeps a seed library in its old telephone box. Villagers borrow
a packet of seeds in spring, grow the plants, and bring back seeds from their harvest in
autumn. The librarian, Mr Okonkwo-Pratt, is putting the library online, and needs labels for
the packets and links for the website.

## 1. Name a variety

Every variety of seed gets a UUID computed from its name, so that every copy of the catalogue
agrees on it without asking anyone. The stub has the library's own namespace,
`fennick()`.

Write `variety_id`, the UUID of version 5 for the variety's name in that namespace. Names
are written by hand, so ignore spaces around a name and the difference between capital and
small letters: `" Sweet Pea"` and `"sweet pea"` are one variety.

## 2. Read a label

The old paper labels have UUIDs written in all sorts of ways: in capitals, without hyphens, in
braces, with `urn:uuid:` in front, and often with stray spaces around them. Write
`tidy_label`, which reads a label and writes it again in the standard form. A label that is
not a UUID gives `Err(Nil)`.

## 3. Lend a packet

Each loan gets a fresh random UUID. Write `new_loan`. The tests seed the random source, so
your loans will be the same on every run there.

## 4. Link to a search

The website searches the catalogue at `https://seeds.fennick.example/search`, with the words in
`q` and the page number in `page`:

```text
search_link("peas & beans", 2)
// "https://seeds.fennick.example/search?q=peas+%26+beans&page=2"
```

Write `search_link`.

## 5. Link to a packet

Each packet has a page at `https://seeds.fennick.example/shelves/<shelf>/<id>`, where the
shelf is percent-encoded as one segment of the path, and the id is the packet's UUID:

```text
packet_link("herbs/spices", id)
// "https://seeds.fennick.example/shelves/herbs%2Fspices/6ba7b810-9dad-11d1-80b4-00c04fd430c8"
```

Write `packet_link`.

## 6. Read a search link

The website's log records every search link. Write `read_search`, which takes a link back
apart into the words and the page number. A link without a query, without a `q` or a
`page`, with a page that is not a number, or with broken percent-encoding gives `Err(Nil)`.
When a name appears twice, the first one counts.

Every link that `search_link` makes, `read_search` must read back.
