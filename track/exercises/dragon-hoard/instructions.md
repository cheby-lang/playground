# Dragon Hoard

Ember is a dragon of the old school. She sleeps on her treasure, and she
knows exactly how much of it there is, because she keeps a ledger: for
each kind of treasure, how many pieces she has. Lately her claws have
grown too big for the quill, so she has hired you to keep the ledger in
`src/ember.cheby`.

A hoard is a map from the name of a treasure to the number of pieces, and
the file names that type `Hoard`. A treasure that Ember does not have is
never in the map with `0` pieces: it is not in the map at all.

## 1. Count the treasure

Write `empty_hoard`, which returns a hoard with nothing in it, and
`count_of`, which returns how many pieces of a treasure the hoard holds,
or `0` when it holds none.

```cheby
let hoard = map::from_list([("gold coin", 120), ("ruby", 3)])
assert ember::count_of(hoard, "ruby") == 3
assert ember::count_of(hoard, "emerald") == 0
```

## 2. Stash new treasure

Write `stash`, which adds a number of pieces of a treasure to the hoard.
The number is always at least 1.

```cheby
let hoard = map::from_list([("ruby", 3)])
let richer = ember::stash(hoard, "ruby", 2)
assert ember::count_of(richer, "ruby") == 5
```

## 3. Count the loot

After a raid, Ember tips out her sack and reads the loot off as pairs of a
treasure and a number of pieces. The same treasure may come up more than
once. Write `from_loot`, which makes a hoard of all of it.

Her nephew Smudge does it differently: he picks up the pieces one at a
time and calls out the name of each. Write `from_pile`, which makes a
hoard from his list of names.

```cheby
let loot = ember::from_loot([("ruby", 2), ("gold coin", 50), ("ruby", 1)])
assert ember::count_of(loot, "ruby") == 3
let pile = ember::from_pile(["ruby", "crown", "ruby"])
assert ember::count_of(pile, "ruby") == 2
```

## 4. Spend treasure

Sometimes Ember must pay a wizard or bribe a knight. Write `spend`, which
takes a number of pieces of a treasure out of the hoard. When the hoard
does not have that many, nothing is spent and `spend` returns `None`.
Remember that a treasure with no pieces left is not in the hoard.

```cheby
let hoard = map::from_list([("ruby", 3)])
assert ember::spend(hoard, "ruby", 1) == Some(map::from_list([("ruby", 2)]))
assert ember::spend(hoard, "ruby", 3) == Some(map::new())
assert ember::spend(hoard, "ruby", 4) == None
```

## 5. Price the hoard

A travelling jeweller left Ember a price list, a map from the name of a
treasure to the price of one piece. Write `worth`, which returns what the
whole hoard is worth. A treasure the jeweller did not price is worth
nothing to him.

```cheby
let hoard = map::from_list([("ruby", 3), ("old boot", 1)])
let prices = map::from_list([("ruby", 500), ("gold coin", 10)])
assert ember::worth(hoard, prices) == 1500
```

## 6. Marry two hoards

Ember is getting married to Cinder, and their hoards will become one.
Write `merge_hoards`, which returns a hoard with the treasure of both.

```cheby
let hoard = map::from_list([("ruby", 3), ("crown", 1)])
let cinder = map::from_list([("ruby", 2), ("harp", 1)])
let ours = ember::merge_hoards(hoard, cinder)
assert ember::count_of(ours, "ruby") == 5
assert map::size(ours) == 3
```

## 7. Write the ledger

Write `ledger`, which returns one line for each treasure, such as
`ruby: 3`, in the alphabetical order of the treasures' names.

```cheby
let hoard = map::from_list([("ruby", 3), ("crown", 1)])
assert ember::ledger(hoard) == ["crown: 1", "ruby: 3"]
```
