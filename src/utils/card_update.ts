/**
 * @file Tells when another build of the card is on the server
 * @module utils.card_update
 *
 * A dashboard left open keeps running the card it was loaded with. The build
 * writes a fingerprint of the bundle in it, and again at the very end of the
 * file (see `buildIdPlugin` in vite.config.ts). While a card is on screen,
 * the end of the file on the server is read now and then (a few hundred
 * bytes, not the bundle): another fingerprint there, and a button offers to
 * reload the page.
 *
 * One button for the page, whatever the number of cards.
 */

import { LitElement, css, html, nothing } from "lit";
import type { ReactiveController, ReactiveControllerHost } from "lit";

import i18n from "../translations/myi18n.js";

/** Fingerprint of the running bundle: this text is replaced by the build. */
export const MY_BUILD = "@@REEFCARDBUILD@";

/** Between two looks at the server (ms). */
export const CHECK_INTERVAL_MS = 5 * 60 * 1000;
/** Coming back to the page checks again, but not more often than this (ms). */
export const CHECK_MIN_MS = 60 * 1000;
/** End of the file read: the fingerprint, then the link to the source map. */
const TAIL_BYTES = 300;

const MARK = /ha-reef-card build:([0-9a-f]{16}) version:([^\s*]+)/;

export interface CardBuild {
  build: string;
  version: string;
}

/** The fingerprint written at the end of a bundle, null when there is none. */
export function read_build(tail: string): CardBuild | null {
  const found = MARK.exec(tail);
  return found
    ? { build: found[1] as string, version: found[2] as string }
    : null;
}

/** The address with a parameter no cache has seen. */
function uncached(url: string): string {
  const out = new URL(url);
  out.searchParams.set("check", String(Date.now()));
  return out.href;
}

/**
 * The build on the server. Null when it cannot be told: server gone, file
 * being copied, older bundle.
 *
 * @throws when the server does not serve parts of a file: asking again would
 *   download the whole bundle each time
 */
export async function server_build(url: string): Promise<CardBuild | null> {
  let answer: Response;
  try {
    answer = await fetch(uncached(url), {
      headers: { Range: `bytes=-${TAIL_BYTES}` },
      cache: "no-store",
    });
  } catch {
    return null;
  }
  if (answer.status === 206) return read_build(await answer.text());
  void answer.body?.cancel();
  if (answer.status === 200) throw new Error("no partial content");
  return null;
}

/**
 * The address the next page load will take the card from: the dashboard
 * resource of the same file. HACS changes its `hacstag` at each update.
 */
export async function next_url(hass: any, url: string): Promise<string> {
  try {
    const resources = await hass.callWS({ type: "lovelace/resources" });
    const path = new URL(url).pathname;
    for (const resource of resources) {
      const candidate = new URL(resource.url, url);
      if (candidate.pathname === path) return candidate.href;
    }
  } catch {
    // No such command, or a resource that is not an address: keep ours
  }
  return url;
}

/**
 * Put the new bundle in the browser caches under the address the page will
 * ask for: when that address did not change (YAML resources, a file copied by
 * hand), a plain reload would run the old one again.
 */
export async function refresh_caches(url: string): Promise<void> {
  try {
    // The service worker of Home Assistant answers from its own copies
    if (typeof caches !== "undefined")
      for (const name of await caches.keys())
        await (await caches.open(name)).delete(url);
    await (await fetch(url, { cache: "reload" })).arrayBuffer();
  } catch {
    // Reloading is still worth a try
  }
}

/** Looks for another build while at least one card is on the page. */
export class CardUpdateWatcher {
  /** The other build found on the server. */
  found: CardBuild | null = null;
  private _cards = 0;
  private _timer: ReturnType<typeof setInterval> | null = null;
  private _last = 0;
  private _unsupported = false;
  private _dismissed = "";
  private _button: ReefCardUpdate | null = null;

  constructor(
    private readonly _url: string,
    private readonly _mine: string = MY_BUILD,
    private readonly _reload_page: () => void = () => window.location.reload(),
  ) {}

  /** Whether there is a fingerprint to compare and a server to ask. */
  private get _able(): boolean {
    return (
      !this._unsupported &&
      /^[0-9a-f]{16}$/.test(this._mine) &&
      /^https?:/.test(this._url)
    );
  }

  add(): void {
    this._cards++;
    if (this._cards > 1 || !this._able) return;
    document.addEventListener("visibilitychange", this._on_visible);
    this._timer = setInterval(() => void this.check(), CHECK_INTERVAL_MS);
    this._show();
    this._on_visible();
  }

  remove(): void {
    this._cards--;
    if (this._cards > 0) return;
    this._stop();
    this._hide();
  }

  private _stop(): void {
    document.removeEventListener("visibilitychange", this._on_visible);
    if (this._timer !== null) clearInterval(this._timer);
    this._timer = null;
  }

  private _on_visible = (): void => {
    if (Date.now() - this._last >= CHECK_MIN_MS) void this.check();
  };

  /** Look at the server, unless nobody is looking at the page. */
  async check(): Promise<void> {
    if (document.hidden) return;
    this._last = Date.now();
    try {
      const theirs = await server_build(this._url);
      if (!theirs) return;
      this.found = theirs.build === this._mine ? null : theirs;
      this._show();
    } catch {
      this._unsupported = true;
      this._stop();
    }
  }

  /** Show the button when there is something to offer, hide it otherwise. */
  private _show(): void {
    if (
      !this.found ||
      this.found.build === this._dismissed ||
      this._cards === 0
    ) {
      this._hide();
      return;
    }
    if (!this._button) {
      this._button = document.createElement(
        "reef-card-update",
      ) as ReefCardUpdate;
      this._button.watcher = this;
      document.body.appendChild(this._button);
    }
    this._button.version = this.found.version;
  }

  private _hide(): void {
    this._button?.remove();
    this._button = null;
  }

  /** Not now: nothing more about this build until the page is reloaded. */
  dismiss(): void {
    this._dismissed = this.found?.build ?? "";
    this._hide();
  }

  /** Reload the page on the new build. */
  async reload(): Promise<void> {
    const hass = (document.querySelector("home-assistant") as any)?.hass;
    await refresh_caches(await next_url(hass, this._url));
    this._reload_page();
  }
}

/** The button, over the page. */
export class ReefCardUpdate extends LitElement {
  static override styles = css`
    :host {
      position: fixed;
      right: 16px;
      bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      z-index: 7;
      display: flex;
      align-items: center;
      gap: 4px;
      max-width: calc(100vw - 32px);
      box-sizing: border-box;
      padding: 6px 8px 6px 14px;
      border-radius: 22px;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      font-size: 14px;
    }
    button {
      border: none;
      border-radius: 16px;
      padding: 6px 12px;
      background: rgba(255, 255, 255, 0.22);
      color: inherit;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    button.later {
      background: none;
      padding: 6px 8px;
    }
    button:disabled {
      opacity: 0.6;
      cursor: wait;
    }
  `;

  static override get properties() {
    return { version: {}, _busy: { state: true } };
  }

  version = "";
  watcher: CardUpdateWatcher | null = null;
  _busy = false;

  private async _reload(): Promise<void> {
    // The new bundle is downloaded before the page reloads
    this._busy = true;
    await this.watcher?.reload();
  }

  override render() {
    return html`<span
        >${i18n._("card_update_available", { version: this.version })}</span
      >
      <button
        class="reload"
        ?disabled=${this._busy}
        @click=${() => this._reload()}
      >
        ${i18n._("card_update_reload")}
      </button>
      ${
        this._busy
          ? nothing
          : html`<button
              class="later"
              title=${i18n._("card_update_later")}
              aria-label=${i18n._("card_update_later")}
              @click=${() => this.watcher?.dismiss()}
            >
              ✕
            </button>`
      }`;
  }
}

if (!customElements.get("reef-card-update"))
  customElements.define("reef-card-update", ReefCardUpdate);

/** The watcher of the page. */
const watcher = new CardUpdateWatcher(import.meta.url);

/** Have a card watch for updates for as long as it is on the page. */
export function watch_card_update(
  host: ReactiveControllerHost,
  on: CardUpdateWatcher = watcher,
): ReactiveController {
  const controller: ReactiveController = {
    hostConnected: () => on.add(),
    hostDisconnected: () => on.remove(),
  };
  host.addController(controller);
  return controller;
}
