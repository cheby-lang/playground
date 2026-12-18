# Instructions

Every autumn, the valley of Lindell fills with hot air balloons for its
festival. Oskar, who flies the big striped balloon called _Marmalade_, asks
you to write the calculator that he takes up in his basket.

## 1. Measure the envelope

The envelope of a balloon is close to a sphere. Write `envelope_volume`,
which takes the radius in metres and returns the volume in cubic metres,
⁴⁄₃ × π × radius³.

```text
balloon::envelope_volume(10.0)
// => 4188.790204786391
```

## 2. Count the passengers

Each cubic metre of hot air lifts 0.25 kg. The basket, the burner and Oskar
weigh 150.0 kg together, and every passenger counts as 85.0 kg. Write
`passengers`, which takes the volume and returns how many passengers the
balloon can carry. A balloon too small to lift its basket carries no one.

```text
balloon::passengers(3053.6)
// => 7
```

## 3. Sell the tickets

A ride costs 12.0 crowns to board and 2.5 crowns for every minute in the
air. Write `fare`, which takes the whole minutes of a ride.

```text
balloon::fare(30)
// => 87.0
```

## 4. Print the price

The tickets show the price with two decimals and the word `crowns`. Write
`price_tag`.

```text
balloon::price_tag(87.0)
// => "87.00 crowns"
```

## 5. Read the altimeter

Oskar's altimeter shows metres, but the airfield radios in feet. One foot is
0.3048 metres. Write `feet`, which returns the altitude in whole feet,
rounded to the nearest foot, with halves rounded away from zero. A broken
altimeter shows a value that is not a number or is infinite: then `feet`
returns `0`.

```text
balloon::feet(1000.0)
// => 3281
```

## 6. Watch the climb

Write `climb_rate`, which takes the altitude at the start of a climb, the
altitude at its end, and the whole minutes between them. It returns the
metres climbed per minute. A descent is a negative rate. When no time has
passed, the rate is `0.0`.

```text
balloon::climb_rate(100.0, 400.0, 6)
// => 50.0
```
