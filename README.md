# fluent-icon

A lightweight `<fluent-icon>` web component for rendering [Microsoft Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons).

- **~70 common icons pre-bundled** for instant rendering (zero network cost)
- **On-demand CDN fetch** for any icon not in the bundle — loaded from [jsDelivr](https://www.jsdelivr.com/)
- **Shadow DOM** encapsulation with CSS custom properties
- **Accessible** — supports `aria-label` via the `label` attribute
- **Tiny** — no framework dependency, pure Web Components

## Quick Start

```bash
npm install
npm run build
```

```html
<script type="module" src="dist/fluent-icon.js"></script>

<fluent-icon name="home" size="24"></fluent-icon>
<fluent-icon name="star" size="20" variant="filled" color="#f7630c"></fluent-icon>
```

## Attributes

| Attribute | Type                        | Default          | Description                                             |
| --------- | --------------------------- | ---------------- | ------------------------------------------------------- |
| `name`    | `string`                    | —                | Icon name (e.g. `home`, `arrow_left`). **Required.**    |
| `size`    | `16 \| 20 \| 24 \| 28 \| 48` | `20`             | Icon size in pixels.                                    |
| `variant` | `"regular" \| "filled"`     | `"regular"`      | Icon style variant.                                     |
| `label`   | `string`                    | —                | Accessible label. Sets `role="img"` & `aria-label`.     |
| `color`   | CSS color                   | `currentColor`   | Fill color.                                             |

## CSS Custom Properties

| Property              | Default        | Description                  |
| --------------------- | -------------- | ---------------------------- |
| `--fluent-icon-size`  | `20px`         | Overrides the icon size.     |
| `--fluent-icon-color` | `currentColor` | Overrides the fill color.    |

## Events

| Event          | Detail                                           | Description                    |
| -------------- | ------------------------------------------------ | ------------------------------ |
| `icon-loaded`  | `{ name, size, variant, found: boolean }`        | Fires after icon load attempt. |

## JavaScript API

```js
import {
  FluentIcon,
  registerIcon,
  registerIcons,
  resolveIcon,
  clearCache,
} from "fluent-icon";

// Register a custom SVG icon
registerIcon("my_logo", 24, "regular", "<svg>…</svg>");

// Resolve an icon programmatically
const svg = await resolveIcon("home", 24, "regular");
```

## How It Works

1. **Bundled lookup** — On import, ~70 popular icons from `@fluentui/svg-icons` are loaded into an in-memory cache.
2. **Cache check** — When `<fluent-icon>` renders, it first checks the cache.
3. **CDN fallback** — If the icon isn't cached, it's fetched from `cdn.jsdelivr.net/npm/@fluentui/svg-icons/icons/{name}_{size}_{style}.svg` and cached for subsequent use.

## Re-generating Bundled Icons

The curated icon list is in [`scripts/generate-bundled.js`](scripts/generate-bundled.js). To regenerate after modifying the list:

```bash
npm run generate
```

This reads SVGs from the installed `@fluentui/svg-icons` package and writes [`src/icons/bundled-data.ts`](src/icons/bundled-data.ts).

## Demo

```bash
npm run build
# Then open demo/index.html in a browser
```

## Project Structure

```
fluent-icon/
├── demo/
│   └── index.html              # Interactive demo page
├── scripts/
│   └── generate-bundled.js     # Generates bundled icon set
├── src/
│   ├── fluent-icon.ts          # <fluent-icon> custom element
│   ├── index.ts                # Public API entry point
│   └── icons/
│       ├── bundled-data.ts     # Auto-generated icon SVGs
│       ├── fetcher.ts          # CDN fetch + cache
│       └── registry.ts         # Icon resolution logic
├── esbuild.config.js           # Bundle config
├── package.json
├── tsconfig.json
└── README.md
```

## License

MIT
