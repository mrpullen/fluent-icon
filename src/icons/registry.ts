/**
 * Icon registry — the single source-of-truth for icon lookup.
 *
 * Lookup order:
 *   1. Manually registered icons (`registerIcon`)
 *   2. Bundled icon set (auto-loaded from bundled-data.ts)
 *   3. On-demand CDN fetch
 */

import { BUNDLED_ICONS } from "./bundled-data.js";
import { buildKey, cacheIcon, fetchIcon, hasCachedIcon } from "./fetcher.js";

// Seed the cache with all bundled icons on module init
for (const [key, svg] of Object.entries(BUNDLED_ICONS)) {
  cacheIcon(key, svg);
}

/**
 * Register a custom icon SVG under the given key.
 * This takes highest priority and will never be overwritten by the CDN.
 */
export function registerIcon(
  name: string,
  size: number,
  style: "regular" | "filled",
  svg: string,
): void {
  cacheIcon(buildKey(name, size, style), svg);
}

/**
 * Register many icons at once.
 *
 * @example
 * registerIcons({
 *   "my_custom_icon_24_regular": "<svg>…</svg>",
 * });
 */
export function registerIcons(icons: Record<string, string>): void {
  for (const [key, svg] of Object.entries(icons)) {
    cacheIcon(key, svg);
  }
}

/**
 * Resolve an icon.
 * Returns the SVG string from cache/bundled, or fetches it from the CDN.
 * Returns `null` if the icon doesn't exist anywhere.
 */
export async function resolveIcon(
  name: string,
  size: number,
  style: "regular" | "filled",
): Promise<string | null> {
  const key = buildKey(name, size, style);

  // Fast path: already in memory (bundled or previously fetched)
  if (hasCachedIcon(key)) {
    return (await fetchIcon(key))!; // will resolve from cache instantly
  }

  // Slow path: fetch from CDN
  return fetchIcon(key);
}

export { buildKey } from "./fetcher.js";
