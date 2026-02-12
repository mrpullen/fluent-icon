/**
 * Fetches Fluent UI System Icon SVGs on demand from the jsDelivr CDN.
 * Includes an in-memory cache so each icon is fetched at most once.
 */

const CDN_BASE =
  "https://cdn.jsdelivr.net/npm/@fluentui/svg-icons/icons";

/** In-memory cache: icon key → SVG string (or pending promise). */
const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

/**
 * Build the canonical key used throughout the library.
 *
 * @example buildKey("home", 24, "regular") → "home_24_regular"
 */
export function buildKey(
  name: string,
  size: number,
  style: "regular" | "filled",
): string {
  return `${name}_${size}_${style}`;
}

/**
 * Fetch an icon SVG from the CDN.
 * Returns the SVG string or `null` if the icon doesn't exist.
 */
export async function fetchIcon(key: string): Promise<string | null> {
  // Already cached
  if (cache.has(key)) return cache.get(key)!;

  // Deduplicate concurrent requests for the same icon
  if (inflight.has(key)) return inflight.get(key)!;

  const url = `${CDN_BASE}/${key}.svg`;
  const promise = fetch(url).then(async (res) => {
    if (!res.ok) {
      inflight.delete(key);
      return null as unknown as string;
    }
    const svg = await res.text();
    cache.set(key, svg);
    inflight.delete(key);
    return svg;
  });

  inflight.set(key, promise);
  return promise;
}

/** Manually add an SVG string to the cache (e.g. for bundled icons). */
export function cacheIcon(key: string, svg: string): void {
  cache.set(key, svg);
}

/** Check whether an icon is already available without fetching. */
export function hasCachedIcon(key: string): boolean {
  return cache.has(key);
}

/** Clear the entire icon cache. */
export function clearCache(): void {
  cache.clear();
}
