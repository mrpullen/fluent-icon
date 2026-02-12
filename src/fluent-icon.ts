import { resolveIcon } from "./icons/registry.js";

/**
 * `<fluent-icon>` — A web component for rendering Microsoft Fluent UI System Icons.
 *
 * @example
 * ```html
 * <fluent-icon name="home" size="24" variant="regular"></fluent-icon>
 * <fluent-icon name="search" size="20" variant="filled"></fluent-icon>
 * ```
 *
 * Attributes:
 *  - `name`    — icon name, e.g. `"home"`, `"arrow_left"` (required)
 *  - `size`    — icon size: `16 | 20 | 24 | 28 | 48` (default `20`)
 *  - `variant` — `"regular" | "filled"` (default `"regular"`)
 *  - `label`   — accessible label; when set, `role="img"` is applied.
 *                Otherwise the icon is hidden from assistive tech (`aria-hidden`).
 *  - `color`   — CSS color value applied via `fill` (default `"currentColor"`)
 */
export class FluentIcon extends HTMLElement {
  static readonly tagName = "fluent-icon";

  /** Observed attributes that trigger re-render. */
  static readonly observedAttributes = [
    "name",
    "size",
    "variant",
    "label",
    "color",
  ];

  // ── Shadow DOM setup ────────────────────────────────────────────────
  private readonly _root: ShadowRoot;
  private readonly _container: HTMLSpanElement;
  private readonly _style: HTMLStyleElement;
  private _currentKey = "";

  constructor() {
    super();
    this._root = this.attachShadow({ mode: "open" });

    this._style = document.createElement("style");
    this._style.textContent = `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        line-height: 0;
        contain: content;
      }
      :host([hidden]) { display: none; }
      .icon {
        display: inline-flex;
        width: var(--fluent-icon-size, 20px);
        height: var(--fluent-icon-size, 20px);
        fill: var(--fluent-icon-color, currentColor);
      }
      .icon svg {
        width: 100%;
        height: 100%;
      }
      /* Loading placeholder shimmer */
      .icon--loading {
        background: linear-gradient(90deg, transparent 25%, rgba(128,128,128,0.15) 50%, transparent 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 2px;
      }
      @keyframes shimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;

    this._container = document.createElement("span");
    this._container.classList.add("icon");
    this._container.setAttribute("part", "icon");

    this._root.append(this._style, this._container);
  }

  // ── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback(): void {
    this._updateAccessibility();
    this._loadIcon();
  }

  attributeChangedCallback(
    attr: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal === newVal) return;
    if (attr === "label") {
      this._updateAccessibility();
    }
    if (attr === "color") {
      this._applyColor();
    }
    if (attr === "size") {
      this._applySize();
    }
    if (["name", "size", "variant"].includes(attr)) {
      this._loadIcon();
    }
  }

  // ── Public attribute accessors ──────────────────────────────────────

  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(v: string) {
    this.setAttribute("name", v);
  }

  get size(): number {
    return parseInt(this.getAttribute("size") ?? "20", 10);
  }
  set size(v: number) {
    this.setAttribute("size", String(v));
  }

  get variant(): "regular" | "filled" {
    return (this.getAttribute("variant") as "regular" | "filled") ?? "regular";
  }
  set variant(v: "regular" | "filled") {
    this.setAttribute("variant", v);
  }

  get label(): string {
    return this.getAttribute("label") ?? "";
  }
  set label(v: string) {
    if (v) this.setAttribute("label", v);
    else this.removeAttribute("label");
  }

  get color(): string {
    return this.getAttribute("color") ?? "currentColor";
  }
  set color(v: string) {
    this.setAttribute("color", v);
  }

  // ── Internal helpers ────────────────────────────────────────────────

  private _applySize(): void {
    this._container.style.setProperty(
      "--fluent-icon-size",
      `${this.size}px`,
    );
  }

  private _applyColor(): void {
    this._container.style.setProperty(
      "--fluent-icon-color",
      this.color,
    );
  }

  private _updateAccessibility(): void {
    if (this.label) {
      this.setAttribute("role", "img");
      this.setAttribute("aria-label", this.label);
      this.removeAttribute("aria-hidden");
    } else {
      this.removeAttribute("role");
      this.removeAttribute("aria-label");
      this.setAttribute("aria-hidden", "true");
    }
  }

  private async _loadIcon(): Promise<void> {
    const iconName = this.name;
    if (!iconName) {
      this._container.innerHTML = "";
      this._container.classList.remove("icon--loading");
      return;
    }

    const key = `${iconName}_${this.size}_${this.variant}`;

    // Avoid reloading the same icon
    if (key === this._currentKey) return;
    this._currentKey = key;

    // Show loading shimmer while fetching
    this._container.innerHTML = "";
    this._container.classList.add("icon--loading");

    this._applySize();
    this._applyColor();

    const svg = await resolveIcon(iconName, this.size, this.variant);

    // Check the icon hasn't changed while we were fetching
    if (this._currentKey !== key) return;

    this._container.classList.remove("icon--loading");

    if (svg) {
      this._container.innerHTML = svg;
    } else {
      // Render a subtle "missing icon" placeholder
      this._container.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor"
                stroke-width="1.5" stroke-dasharray="3 2" fill="none" opacity="0.4"/>
          <line x1="8" y1="8" x2="16" y2="16" stroke="currentColor"
                stroke-width="1.5" opacity="0.3"/>
          <line x1="16" y1="8" x2="8" y2="16" stroke="currentColor"
                stroke-width="1.5" opacity="0.3"/>
        </svg>`;
      console.warn(`[fluent-icon] Icon not found: ${key}`);
    }

    this.dispatchEvent(
      new CustomEvent("icon-loaded", {
        detail: { name: iconName, size: this.size, variant: this.variant, found: !!svg },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

// ── Auto-register ─────────────────────────────────────────────────────
if (!customElements.get(FluentIcon.tagName)) {
  customElements.define(FluentIcon.tagName, FluentIcon);
}

declare global {
  interface HTMLElementTagNameMap {
    "fluent-icon": FluentIcon;
  }
}
