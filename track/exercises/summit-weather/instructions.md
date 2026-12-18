# Instructions

At the top of Mount Brisk stands a weather station run by a cheerful robot
called Nimbus. Nimbus measures the wind and reads the sky in numbers, but the
hikers down in the valley want words. Teach Nimbus to write its bulletins.

## 1. Name the wind

Nimbus measures the wind speed in kilometres per hour. Write `wind_word`:

| Speed           | Word             |
| --------------- | ---------------- |
| below 0         | `"sensor fault"` |
| below 1         | `"calm"`         |
| from 1 to 19    | `"breeze"`       |
| from 20 to 49   | `"wind"`         |
| from 50 to 89   | `"gale"`         |
| 90 and stronger | `"storm"`        |

```text
weather::wind_word(35)
// => "wind"
```

## 2. Read the sky

Nimbus reports the sky as a code of the World Meteorological Organization.
Write `sky`:

| Code           | Sky              |
| -------------- | ---------------- |
| 0              | `"clear"`        |
| 1 or 2         | `"some clouds"`  |
| 3              | `"overcast"`     |
| 45 or 48       | `"fog"`          |
| 61, 63 or 65   | `"rain"`         |
| 71, 73 or 75   | `"snow"`         |
| 95             | `"thunderstorm"` |
| any other code | `"unknown"`      |

```text
weather::sky(63)
// => "rain"
```

## 3. Wet and cold

Nimbus's simpler sensor on the lower slopes only tells whether it is wet and
whether it is freezing. Write `precipitation`: wet and freezing is
`"snow"`, wet and not freezing is `"rain"`, dry and freezing is
`"frost"`, and dry and not freezing is `"dry"`.

```text
weather::precipitation(True, True)
// => "snow"
```

## 4. Open the trail

The ranger decides from the sky code and the wind speed whether the summit
trail is open. Write `trail`, which follows these rules in order:

1. A thunderstorm (code 95) closes the trail: `"closed"`.
2. A wind of 90 or more closes it too.
3. Snow (71, 73 or 75) with a wind of 50 or more closes it.
4. Any other snow means `"bring crampons"`.
5. Fog (45 or 48) means `"guided walks only"`.
6. Otherwise the trail is `"open"`.

```text
weather::trail(73, 60)
// => "closed"
weather::trail(73, 10)
// => "bring crampons"
```

## 5. Write the bulletin

Every hour, Nimbus posts a bulletin with the sky, the wind word and the state
of the trail. Write `bulletin`, which takes the sky code and the wind speed:

```text
weather::bulletin(3, 25)
// => "Summit: overcast, wind. Trail: open."
```

There is one exception. A clear sky with a calm wind is so rare up there that
Nimbus posts `"Summit: a perfect day! Trail: open."` instead.
