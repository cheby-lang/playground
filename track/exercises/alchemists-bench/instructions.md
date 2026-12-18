# Alchemist's Bench

Old Quillon the alchemist has taken you on as an apprentice. Every potion
on her bench has a **potency**, a whole number, and every step of a recipe
changes it: a sprig of moonwort adds to it, a splash of rain water thins
it out. Quillon writes each step as a function from potency to potency,
`fn(Int) -> Int`, and she wants you to write the bench's tools in
`src/alchemy.cheby`.

## 1. Stir twice

Many recipes say "stir twice". Write `apply_twice`, which applies a step
to a potency, and then applies it again to the result.

```cheby
assert alchemy::apply_twice(fn(p) { p + 3 }, 10) == 16
```

## 2. Prepare ingredients

An ingredient is a function that makes a step. Write `add_herb`, which
takes the strength of a herb and returns a step that adds that strength to
the potency.

Write `dilute`, which takes a number of parts of water and returns a step
that divides the potency by that number, rounding toward zero as `/` does.
There is always at least one part.

```cheby
let moonwort = alchemy::add_herb(7)
assert moonwort(10) == 17
let rain_water = alchemy::dilute(3)
assert rain_water(20) == 6
```

## 3. Combine two steps

Write `combine`, which takes two steps and returns one step that does the
first and then the second.

```cheby
let both = alchemy::combine(alchemy::add_herb(2), alchemy::dilute(4))
assert both(10) == 3
```

## 4. Brew a recipe

A recipe is a list of steps. Write `brew`, which applies the steps of a
recipe to a potency in order, and returns the final potency. An empty
recipe leaves the potency as it was.

```cheby
let recipe = [alchemy::add_herb(4), alchemy::dilute(2), alchemy::add_herb(1)]
assert alchemy::brew(recipe, 10) == 8
```

## 5. Check the shelf

The guild's inspector caps every potion on the shelf. Write `cap_all`,
which lowers every potency above a limit to the limit, and leaves the
others alone. Try writing it with a function capture.

Quillon also wants to pick out the potions that are too strong to sell to
beginners. Write `stronger_than`, which takes a limit and returns a
function that tells whether a potency is above that limit.

```cheby
assert alchemy::cap_all([3, 12, 7], 8) == [3, 8, 7]
let too_strong = alchemy::stronger_than(8)
assert list::filter([3, 12, 7, 9], too_strong) == [12, 9]
```

## 6. Simmer

A potion left on the fire changes every minute: its potency becomes three
quarters of what it was, rounded toward zero, plus five. The function
`cool` in the file already does one minute of that.

Write `simmer`, which returns the potency after a number of minutes on the
fire. Then write `settle`, which leaves the potion on the fire until a
minute no longer changes its potency, and returns that potency.

```cheby
assert alchemy::simmer(100, 2) == 65
assert alchemy::settle(100) == 20
```
