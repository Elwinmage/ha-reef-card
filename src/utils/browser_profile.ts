/**
 * Settings of one browser: the same dashboard shows a lighter card on a wall
 * tablet and the full one on a desktop. Each browser carries an id (chosen
 * with `?browser_id=<name>` in the address, or in the editor of the House
 * View card); the `browsers` option of a card maps ids to option overrides:
 *
 *   browsers:
 *     tablette-salon: { render: light }
 *     "tablette-*": { max_pixel_ratio: 0.75 }
 *
 * Same logic as browser-profile.js of ha-house-view-component: the id is
 * shared by the cards of the ReefTech family (same storage key).
 */

/** Key of the id chosen by the user (address, editor). */
export const ID_KEY = "reeftech-browser-id";
/** Key of the id made up when none was chosen (a browser_mod id wins over it). */
export const AUTO_KEY = "reeftech-browser-id-auto";
/** Where browser_mod keeps the id of the browser. */
export const BROWSER_MOD_KEY = "browser_mod-browser-id";
/** Parameter of the address naming the browser (kept for good). */
export const URL_PARAM = "browser_id";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
type Options = Record<string, any>;

/** Run fn, fallback when the storage or the address refuse. */
function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

/** Ids are letters, digits, `-`, `_` and `.`, at most 64 characters, else ''. */
export function clean_id(raw: unknown): string {
  const id = String(raw ?? "").trim();
  return /^[A-Za-z0-9._-]{1,64}$/.test(id) ? id : "";
}

function storage_of(storage: Store | undefined): Store {
  if (storage !== undefined) return storage;
  return safe(() => globalThis.localStorage, null);
}

/** The browser_mod id: a JSON string (recent versions) or a bare one. */
function browser_mod_id(store: Store): string {
  const raw = safe(() => store?.getItem(BROWSER_MOD_KEY) ?? null, null);
  if (!raw) return "";
  const value = safe(() => JSON.parse(raw), raw);
  return typeof value === "string" ? value : "";
}

/**
 * The id of this browser: the one of the address (then kept), the one
 * chosen before, the browser_mod one, or one made up and kept.
 */
export function browser_id(
  opts: { storage?: Store; search?: string } = {},
): string {
  const store = storage_of(opts.storage);
  const query =
    opts.search !== undefined
      ? opts.search
      : safe(() => globalThis.location.search, "");
  const from_url = clean_id(
    safe(() => new URLSearchParams(query).get(URL_PARAM), null),
  );
  if (from_url) {
    safe(() => store?.setItem(ID_KEY, from_url), undefined);
    return from_url;
  }
  const chosen = clean_id(safe(() => store?.getItem(ID_KEY), null));
  if (chosen) return chosen;
  const mod = browser_mod_id(store);
  if (mod) return mod;
  let auto = clean_id(safe(() => store?.getItem(AUTO_KEY), null));
  if (!auto) {
    auto = `browser-${Math.random().toString(36).slice(2, 10)}`;
    safe(() => store?.setItem(AUTO_KEY, auto), undefined);
  }
  return auto;
}

/** Does `pattern` (`*` standing for any characters) name `id`? Case ignored. */
export function id_matches(pattern: string, id: string): boolean {
  const p = String(pattern ?? "").trim();
  if (!p || !id) return false;
  if (!p.includes("*")) return p.toLowerCase() === id.toLowerCase();
  const re = new RegExp(
    `^${p
      .split("*")
      .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
      .join(".*")}$`,
    "i",
  );
  return re.test(id);
}

const is_plain = (v: unknown): v is Options =>
  v !== null && typeof v === "object" && !Array.isArray(v);

/** `over` laid on `base`: objects merged key by key, the rest replaced. */
export function merge_options(base: Options, over: Options): Options {
  const out: Options = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = is_plain(v) && is_plain(out[k]) ? merge_options(out[k], v) : v;
  }
  return out;
}

/**
 * Overrides of `browsers` applying to `id`, laid in order: the patterns
 * first (the broader before the narrower), then the exact id.
 */
export function overrides_for(
  browsers: unknown,
  id: string,
): { keys: string[]; overrides: Options } {
  if (!is_plain(browsers) || !id) return { keys: [], overrides: {} };
  // patterns (0) before exact ids (1), then by their plain characters
  const rank = (k: string) =>
    (k.includes("*") ? 0 : 1000) + k.replace(/\*/g, "").length;
  const keys = Object.keys(browsers)
    .filter((k) => is_plain(browsers[k]) && id_matches(k, id))
    .sort((a, b) => rank(a) - rank(b));
  let overrides: Options = {};
  for (const k of keys) overrides = merge_options(overrides, browsers[k]);
  delete overrides.browsers; // no nesting
  return { keys, overrides };
}

/**
 * The configuration as this browser uses it: its overrides laid over the
 * options; `browser` tells which id and keys applied. The configuration
 * given is left unchanged.
 */
export function config_for_browser<T extends Options>(
  config: T,
  id: string = browser_id(),
): T {
  if (!config || !is_plain(config.browsers)) return config;
  const { keys, overrides } = overrides_for(config.browsers, id);
  if (!keys.length) return config;
  return {
    ...merge_options(config, overrides),
    browsers: config.browsers,
    browser: { id, keys },
  } as unknown as T;
}
