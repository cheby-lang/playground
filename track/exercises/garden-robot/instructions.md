# Instructions

Pip is a small robot that waters the community garden on Elm Street. Every
morning it rolls to the tap, fills its tank, and visits the tomato plants one
by one. Pip's memory chip is still empty: write the module that tells it how
to plan its morning.

Each plant needs `litres_per_plant` litres of water. That constant is
already in the module.

## 1. Know the size of the tank

Pip's tank holds 15 litres. Set the constant `tank_litres` to that.

```text
garden::tank_litres
// => 15
```

## 2. Work out the water

Write `water_needed`, which takes the number of plants and returns how many
litres of water they need together.

```text
garden::water_needed(7)
// => 14
```

## 3. Count the trips to the tap

Pip fills its tank once on each trip, and it goes to the tap only when a
plant still needs water. Write `trips`, which returns how many trips Pip
needs for a number of plants. A garden with no plants needs no trip.

```text
garden::trips(7)
// => 1
garden::trips(8)
// => 2
```

## 4. Measure what is left

Pip fills its tank to the top on every trip. Write `leftover`, which returns
the litres still in the tank after the last plant is watered.

```text
garden::leftover(7)
// => 1
garden::leftover(8)
// => 14
```

## 5. Plan the morning

Watering one plant takes 3 minutes, and each trip to the tap takes 4 minutes.
Write `morning_minutes`, which returns how many minutes Pip works in all.

```text
garden::morning_minutes(8)
// => 32
```
