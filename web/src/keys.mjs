// Keyboard shortcuts as the reader's platform names them. CodeMirror's
// `Mod` is Cmd on a Mac and Ctrl elsewhere, so the labels follow it.

const platform =
  globalThis.navigator?.userAgentData?.platform ?? globalThis.navigator?.platform ?? "";

/** Whether the page runs on a Mac, an iPhone or an iPad. */
export const isMac = /mac|iphone|ipad|ipod/i.test(platform);

/**
 * `text` with each shortcut written with Ctrl, such as `Ctrl+Shift+Enter`,
 * in the form a Mac writes it, `⇧⌘Enter`, on a Mac.
 */
export const keys = (text) =>
  isMac
    ? text.replace(/Ctrl\+(Shift\+)?(\w+)/g, (_, shift, key) => `${shift ? "⇧" : ""}⌘${key}`)
    : text;

/** Rewrites the shortcuts in the titles under `root` for this platform. */
export function labelShortcuts(root) {
  for (const element of root.querySelectorAll("[title*='Ctrl+']"))
    element.title = keys(element.title);
}
