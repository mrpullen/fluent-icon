/**
 * fluent-icon
 *
 * A <fluent-icon> web component for rendering Microsoft Fluent UI System Icons.
 * Pre-bundles ~50 common icons and fetches the rest on demand from a CDN.
 *
 * @example
 * ```html
 * <script type="module" src="fluent-icon.js"></script>
 * <fluent-icon name="home" size="24"></fluent-icon>
 * ```
 */

// Core web component (auto-registers <fluent-icon>)
export { FluentIcon } from "./fluent-icon.js";

// Registry helpers — for advanced users who want to add custom icons
export {
  registerIcon,
  registerIcons,
  resolveIcon,
  buildKey,
} from "./icons/registry.js";

// Low-level cache control
export {
  fetchIcon,
  cacheIcon,
  hasCachedIcon,
  clearCache,
} from "./icons/fetcher.js";
