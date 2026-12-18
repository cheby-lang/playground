# Birdwatchers

On Gull Island, ten miles out to sea, the Feathered Friends club meets
every Sunday in the lighthouse keeper's kitchen. Each member carries a
notebook with the species of bird they have seen this year. A species
counts once, however many times you see it: the forty-third puffin of the
season is no news.

The club wants a program to compare notebooks, and you write it in
`src/club.cheby`. A notebook is a set of species names.

## 1. Fill in a notebook

During a walk, a member jots down the name of every bird they see, in a
list, with repeats. Write `notebook`, which turns that list into a
notebook, and `species_count`, which tells how many different species the
list holds.

```cheby
let walk = ["puffin", "gannet", "puffin", "shag"]
assert club::notebook(walk) == set::from_list(["gannet", "puffin", "shag"])
assert club::species_count(walk) == 3
```

## 2. Spot a bird

Write `spot`, which adds a species to a notebook, and `has_seen`, which
tells whether a species is in a notebook.

```cheby
let mine = club::spot(set::from_list(["puffin"]), "razorbill")
assert club::has_seen(mine, "razorbill")
assert !club::has_seen(mine, "eagle")
```

## 3. Compare two notebooks

Write three functions that each take two notebooks:

- `seen_by_either`: the species that at least one of the two has seen,
- `seen_by_both`: the species that both have seen,
- `bragging_rights`: the species the first has seen and the second has
  not.

```cheby
let mine = set::from_list(["puffin", "shag", "eagle"])
let yours = set::from_list(["puffin", "gannet"])
assert club::seen_by_both(mine, yours) == set::from_list(["puffin"])
assert club::bragging_rights(mine, yours) == set::from_list(["shag", "eagle"])
```

## 4. Finish a challenge

Each month the club sets a challenge, a list of species to see. Write
`completes`, which tells whether a notebook has every species of the
challenge. A challenge with no species is done before it starts.

```cheby
let mine = set::from_list(["puffin", "shag", "eagle"])
assert club::completes(mine, ["shag", "puffin"])
assert !club::completes(mine, ["shag", "kittiwake"])
```

## 5. Look at the whole club

Write `club_list`, the species that any member of the club has seen, and
`seen_by_everyone`, the species that every member has seen. A club with
no members has seen nothing.

```cheby
let members = [
  set::from_list(["puffin", "shag"]),
  set::from_list(["puffin", "gannet"]),
  set::from_list(["puffin", "shag", "eagle"]),
]
assert set::size(club::club_list(members)) == 4
assert club::seen_by_everyone(members) == set::from_list(["puffin"])
```

## 6. Find the rarities

A **rarity** is a species that exactly one member of the club has seen.
Write `rarities`.

```cheby
let members = [
  set::from_list(["puffin", "shag"]),
  set::from_list(["puffin", "gannet"]),
  set::from_list(["puffin", "shag", "eagle"]),
]
assert club::rarities(members) == set::from_list(["gannet", "eagle"])
```

## 7. Write up a notebook

For the club's newsletter, write `write_up`, which lists the species of a
notebook in alphabetical order, with a comma and a space between them.

```cheby
let mine = set::from_list(["shag", "eagle", "puffin"])
assert club::write_up(mine) == "eagle, puffin, shag"
```
