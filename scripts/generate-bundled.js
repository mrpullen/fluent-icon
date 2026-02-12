/**
 * Reads ~50 common icon SVGs from the installed @fluentui/svg-icons package
 * and generates a TypeScript module with them embedded as strings.
 *
 * Run:  node scripts/generate-bundled.js
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const ICONS_PKG = resolve(ROOT, "node_modules/@fluentui/svg-icons/icons");
const OUT_FILE = resolve(ROOT, "src/icons/bundled-data.ts");

// ── Curated list of common icons to bundle ──────────────────────────────
// Format: name_size_style   (matches the SVG filename without extension)
const CURATED = [
  // Navigation
  "home_20_regular",
  "home_20_filled",
  "home_24_regular",
  "home_24_filled",
  "navigation_20_regular",
  "navigation_24_regular",
  "arrow_left_20_regular",
  "arrow_right_20_regular",
  "arrow_left_24_regular",
  "arrow_right_24_regular",
  "chevron_down_20_regular",
  "chevron_right_20_regular",
  "chevron_down_24_regular",
  "chevron_right_24_regular",

  // Actions
  "add_20_regular",
  "add_24_regular",
  "delete_20_regular",
  "delete_24_regular",
  "edit_20_regular",
  "edit_24_regular",
  "save_20_regular",
  "save_24_regular",
  "share_20_regular",
  "share_24_regular",
  "copy_20_regular",
  "copy_24_regular",
  "search_20_regular",
  "search_24_regular",
  "filter_20_regular",
  "filter_24_regular",
  "attach_20_regular",
  "attach_24_regular",
  "dismiss_20_regular",
  "dismiss_24_regular",
  "checkmark_20_regular",
  "checkmark_24_regular",
  "more_horizontal_20_regular",
  "more_horizontal_24_regular",

  // Communication
  "mail_20_regular",
  "mail_24_regular",
  "chat_20_regular",
  "chat_24_regular",
  "call_20_regular",
  "call_24_regular",

  // Content
  "document_20_regular",
  "document_24_regular",
  "folder_20_regular",
  "folder_24_regular",

  // People
  "person_20_regular",
  "person_24_regular",
  "person_20_filled",
  "person_24_filled",

  // Misc
  "settings_20_regular",
  "settings_24_regular",
  "calendar_20_regular",
  "calendar_24_regular",
  "info_20_regular",
  "info_24_regular",
  "warning_20_regular",
  "warning_24_regular",
  "error_circle_20_regular",
  "error_circle_24_regular",
  "eye_20_regular",
  "eye_24_regular",
  "lock_closed_20_regular",
  "lock_closed_24_regular",
  "star_20_regular",
  "star_20_filled",
  "star_24_regular",
  "star_24_filled",
  "heart_20_regular",
  "heart_20_filled",
  "heart_24_regular",
  "heart_24_filled",
];

function generate() {
  const entries = [];
  let found = 0;
  let missing = 0;

  for (const key of CURATED) {
    const svgPath = resolve(ICONS_PKG, `${key}.svg`);
    if (existsSync(svgPath)) {
      const svg = readFileSync(svgPath, "utf-8").trim();
      entries.push(`  "${key}": ${JSON.stringify(svg)}`);
      found++;
    } else {
      console.warn(`⚠  Icon not found, skipping: ${key}`);
      missing++;
    }
  }

  const outDir = dirname(OUT_FILE);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

  const code = [
    "// ──────────────────────────────────────────────────────────────────────",
    "// AUTO-GENERATED — do not edit by hand.",
    "// Re-generate with:  node scripts/generate-bundled.js",
    "// ──────────────────────────────────────────────────────────────────────",
    "",
    "/** Pre-bundled SVG strings keyed by `name_size_style`. */",
    "export const BUNDLED_ICONS: Record<string, string> = {",
    entries.join(",\n"),
    "};",
    "",
  ].join("\n");

  writeFileSync(OUT_FILE, code, "utf-8");
  console.log(`✔  Generated ${OUT_FILE}`);
  console.log(`   ${found} icons bundled, ${missing} skipped`);
}

generate();
