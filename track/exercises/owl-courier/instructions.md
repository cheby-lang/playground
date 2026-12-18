# Owl Courier

At night, the owls of the Owl Courier carry letters and small parcels across
the valley. You have joined the sorting desk, and the desk's helpers in
`src/courier.cheby` are yours to write. Each task has a call that takes a
function last, so write that call with `use`.

## 1. Labels and weights

Write `labels`, which makes a label `"To: <name>"` for each name, in order.
Use `list::map`.

Write `total_weight`, which adds up the weights of the parcels on the desk.
Use `list::fold`, with two binders.

```cheby
assert courier::labels(["Wren", "Mrs Badger"]) == ["To: Wren", "To: Mrs Badger"]
assert courier::total_weight([120, 80, 300]) == 500
```

## 2. Owls fly at night

Write `at_night`, which takes an hour of the day and a function `fly`. Owls
fly from 20 o'clock to 5 o'clock, both included. At those hours `at_night`
calls `fly` and returns what it gives. At any other hour it returns
`"The owls are asleep"` and does not call `fly`.

Then write `send_letter` with `use <- at_night(hour)`. At night it says
`"Hoo! A letter flies to <name>"`.

```cheby
assert courier::send_letter("Mrs Badger", 23) == "Hoo! A letter flies to Mrs Badger"
assert courier::send_letter("Mrs Badger", 9) == "The owls are asleep"
```

## 3. Book a parcel

A customer gives a place and the parcel's weight in grams, written as text.
Write `book`. It checks three things in this order and stops at the first
problem:

1. that an owl flies to the place, with `check_place`;
2. that the weight is a number, with `int::parse`. When it is not, the error
   is `"<weight> is not a weight"`;
3. that an owl can carry it, with `check_weight`.

When all is well, it returns `Ok("<place>: <coins> coins")`, where
`postage` gives the coins.

```cheby
assert courier::book("Mill Pond", "250") == Ok("Mill Pond: 5 coins")
assert courier::book("Dark Wood", "250") == Err("no owl flies to Dark Wood")
assert courier::book("Mill Pond", "heavy") == Err("heavy is not a weight")
assert courier::book("Mill Pond", "501") == Err("501 grams is too heavy for an owl")
```

## 4. Nobody home

When nobody is home, a parcel waits in the nest of the owl that flies to its
place. Write `return_nest`, which finds the place's owl with `owl_for`, and
then the owl's nest with `nest_of`. Either may know nothing, and then
`return_nest` returns `None`.

```cheby
assert courier::return_nest("Hollow Oak") == Some("the chimney of the bakery")
assert courier::return_nest("Dark Wood") == None
```

## 5. A bag of parcels

A bag holds orders, each a place and a weight in grams. Write `bag_postage`,
which adds up the postage of every parcel in the bag. Like `book`, it checks
each order with `check_place` and `check_weight`, and it stops at the first
order with a problem. Look up `list::try_fold`, and take each order apart in
the binders.

```cheby
let bag = [("Mill Pond", 250), ("Hollow Oak", 40), ("Bell Tower", 500)]
assert courier::bag_postage(bag) == Ok(16)
assert courier::bag_postage([("Dark Wood", 40)]) == Err("no owl flies to Dark Wood")
```
