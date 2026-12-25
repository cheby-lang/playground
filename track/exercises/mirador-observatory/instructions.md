# Mirador Observatory

High on Cerro Mirador, the observatory's console runs in two places at once.
In the dome, it runs as native code on the computer that steers the
telescope. In the visitor centre, the same Cheby code runs as JavaScript, on a
dashboard in the visitors' browsers. Ana, the observatory's programmer, wants
the dashboard to use the browser's own JavaScript where it can, and the dome to
keep working exactly as before.

You edit two files: `src/sky.cheby`, the console, and `src/sky.mjs`, its
JavaScript side. Every function needs a body for the dome and an export for the
dashboard, and from task 2 on both must give the same results. The package already declares
`foreign`, as you can see in its `cheby.toml`. The Test button
runs the dashboard's side.

## 1. Which computer?

Write `host`, which tells where the console runs: `"native"` in the dome and
`"javascript"` on the dashboard. Add the `@external` attribute that binds it to
an export `host` of `./sky.mjs`, write that export, and give the native
answer in the body.

## 2. Altitudes

Visitors type the altitude to point the telescope at, such as `"45"` or
`"45°"`: one or more digits, optionally followed by one `°`, and a value from
0 to 90. A good altitude gives `Ok` with its degrees, so `"45°"` is `Ok(45)`.
Anything else is `Err("bad altitude: <text>")`, with the text exactly as
typed.

`parse_altitude` is already bound to `parseAltitude`. Write the export in
`sky.mjs`, returning a `Result` made with `ok` and `err`, and the native body
in `sky.cheby`.

## 3. The brightest star

A star's magnitude is smaller the brighter it is: Sirius is -1.46, Vega 0.03.
Write `brightest`, the smallest magnitude of a list, or `None` for an empty
list, in JavaScript and in Cheby. Mind the floats: they sit inside a `List`
and an `Option`.

## 4. Star names

The dashboard has a box where a visitor lists stars, separated by commas:
`"Vega, Deneb ,Altair"`. Write `star_names`, which gives the names without
the spaces around them, and leaves out empty names. Both sides again.

## 5. The forecast

The weather service of the mountain answers a moment after it is asked. On the
dashboard, `forecast` must ask it with an export of `sky.mjs` that is an
`async` function. Bind `forecast` to it, and mark the binding so that Cheby
waits for the promise.

The service's answer is `"clouds on night <n>"` on every night whose number
divides by 3, and `"clear skies on night <n>"` on the others. In the dome there
is no service, so the native body works the answer out directly. To play the
service on the dashboard, wait a moment in the export before you answer:
`await new Promise((resolve) => setTimeout(resolve, 1))`.
