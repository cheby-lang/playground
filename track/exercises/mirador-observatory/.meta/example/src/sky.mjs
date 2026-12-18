// The JavaScript side of the sky console: the dashboard runs these functions.

import { err, floatGet, floatNew, listGet, listLength, listNew, none, ok, some } from "cheby:ffi";

export const host = () => "javascript";

export const parseAltitude = (text) => {
  const match = /^([0-9]+)°?$/.exec(text);
  const degrees = match === null ? NaN : Number(match[1]);
  return degrees <= 90 ? ok(degrees) : err(`bad altitude: ${text}`);
};

export const brightest = (magnitudes) => {
  let best;
  for (let i = 0; i < listLength(magnitudes); i++) {
    const magnitude = floatGet(listGet(magnitudes, i));
    if (best === undefined || magnitude < best) best = magnitude;
  }
  return best === undefined ? none() : some(floatNew(best));
};

export const starNames = (line) =>
  listNew(
    line
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name !== ""),
  );

export const forecast = async (night) => {
  // The weather service answers a moment later.
  await new Promise((resolve) => setTimeout(resolve, 1));
  return night % 3 === 0 ? `clouds on night ${night}` : `clear skies on night ${night}`;
};
