// The std cache travels as one file: for each file, its path's length as a
// little-endian u32, the path in UTF-8, the data's length and the data.

/** Reads a pack into a tree of maps: a directory is a Map, a file Uint8Array. */
export function unpack(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const root = new Map();
  let at = 0;
  while (at < bytes.length) {
    const pathLength = view.getUint32(at, true);
    const path = decoder.decode(bytes.subarray(at + 4, at + 4 + pathLength));
    at += 4 + pathLength;
    const length = view.getUint32(at, true);
    const data = bytes.slice(at + 4, at + 4 + length);
    at += 4 + length;
    const parts = path.split("/");
    let dir = root;
    for (const part of parts.slice(0, -1)) {
      if (!dir.has(part)) dir.set(part, new Map());
      dir = dir.get(part);
    }
    dir.set(parts.at(-1), data);
  }
  return root;
}
