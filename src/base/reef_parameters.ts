/**
 * Follow-up of the water parameters: one chart per parameter followed (KH,
 * Ca, Mg, Fe...), drawn over its green (desired), orange (acceptable) and red
 * (danger) zones.
 *
 * A Lovelace card of its own, `custom:reef-parameters-card`. It is followed
 * by chemistry: each chemistry is bound to a source entity (a reeftank
 * chemistry sensor, a ReefDose head, or any probe).
 *
 *   type: custom:reef-parameters-card
 *   aquarium: 01HX…             # optional, the id the editor writes for you
 *   order: [ph, kh]             # optional, order of the chemistries shown
 *   title: Water tests          # optional
 *   columns: 4                  # tiles side by side (default 2)
 *   days: 90                    # window of the charts (default 90)
 *   parameters:                 # default: every chemistry an integration backs
 *     - chemistry: kh           # kh ca mg k sr no2 no3 po4 i fe salinity temperature ph orp
 *       source: sensor.reefer_425_kh
 *     - chemistry: temperature
 *       source: sensor.tank_temperature
 *     - chemistry: fe
 *       source: sensor.my_iron_tests
 *       name: Iron              # optional, the chemistry's name otherwise
 *       ranges: [2, 5, 20, 50]  # optional, see below
 *       colors: ["#039be5", "#039be5", "#43a047", "#ffa600", "#db4437"]
 *   display_style: gauge        # optional: bar (default) or gauge
 *   water: freshwater           # optional: marine or freshwater
 *   stats: false                # optional: hide min / average / max
 *   graph_fill: false           # optional: no shading under the curves
 *   colors: [...]               # optional, for every parameter
 *
 * With `aquarium`, the card follows that aquarium alone: its reeftank
 * chemistry sensors and the ReefDose heads placed in it, nothing from
 * another tank. `parameters` then holds *overrides* merged over that list —
 * a `source` of one's own, a `name`, `ranges`, or `hide: true` to drop a
 * chemistry — so a new chemistry shows up by itself and the configuration
 * only carries what was changed:
 *
 *   aquarium: 01HX…
 *   parameters:
 *     - chemistry: temperature
 *       source: sensor.my_own_probe
 *     - chemistry: fe
 *       hide: true
 *
 * Without `aquarium` the list replaces the defaults instead, as before, and
 * the chemistries of every aquarium are mixed in the same card.
 *
 * `ranges` are the four bounds [acceptable low, desired low, desired high,
 * acceptable high], in the unit of the source; DEFAULT_RANGES (reef) or
 * FRESHWATER_RANGES gives them per chemistry, the `ranges` attribute of the
 * source entity wins over both when present. The water is `water`, else the
 * one of the reeftank aquarium followed, else marine. `colors` are the five
 * colours of the zones those bounds cut (danger low, acceptable low, desired,
 * acceptable high, danger high); an entry left null keeps the theme's. A reeftank
 * chemistry sensor or a ReefDose head keeps its own results (its
 * `measurements` attribute): it is drawn from them and gets a button to add
 * a test; any other entity (a probe) is drawn from the recorder, read-only.
 * The legacy `{ parameter, entity }` shape is still accepted.
 */

//----------------------------------------------------------------------------//
//   IMPORT
//----------------------------------------------------------------------------//
import { LitElement, css, html, nothing, svg } from "lit";

import i18n from "../translations/myi18n.js";
import { watch_card_update } from "../utils/card_update";
import { MyElement } from "./element";
import { parse_ranges } from "../utils/levels";
import {
  apply_parameters_catalog,
  fetch_parameters_catalog,
} from "../utils/parameters_catalog";
import {
  aquarium_water,
  ascending,
  convert_ranges,
  area_stops,
  gradient_stops,
  parse_water,
  series_stats,
  water_ranges,
  zone_colors,
  zone_index,
  type Water,
} from "../utils/parameter_zones";
import "./measurement_history";

//----------------------------------------------------------------------------//

/** Zones of the usual reef parameters, in their usual unit. */
export const DEFAULT_RANGES: Record<string, number[]> = {
  // dKH
  kh: [6.5, 7.5, 9.5, 12],
  // ppm
  ca: [350, 400, 450, 500],
  mg: [1150, 1250, 1400, 1550],
  k: [340, 380, 420, 460],
  sr: [4, 8, 10, 14],
  nh3: [0, 0, 0.02, 0.05],
  nh4: [0, 0, 0.1, 0.25],
  no2: [0, 0, 0.05, 0.1],
  no3: [0.5, 2, 10, 25],
  po4: [0.01, 0.03, 0.1, 0.2],
  // ppb
  i: [40, 50, 80, 120],
  fe: [2, 5, 20, 50],
  // mg/L
  o2: [5, 6, 9, 10],
  // ppt / °C / pH / mV
  salinity: [33, 34, 35.5, 36.5],
  temperature: [23, 24, 27, 28],
  ph: [7.8, 8.0, 8.4, 8.6],
  orp: [250, 300, 450, 500],
};

/**
 * Catalogue of the chemistries the card can follow, mirroring the
 * reeftech-catalog `parameters` section: a unit and, when Home Assistant has
 * one, a sensor `device_class` to match a compatible probe by. The order is
 * the one the editor lists them in.
 */
export interface Chemistry {
  unit: string;
  device_class?: string;
  /** Other spellings of the unit, when integrations do not agree on one. */
  unit_pattern?: RegExp;
}

export const CHEMISTRIES: Record<string, Chemistry> = {
  temperature: { unit: "°C", device_class: "temperature" },
  ph: { unit: "pH", device_class: "ph" },
  orp: { unit: "mV", device_class: "voltage" },
  salinity: { unit: "ppt" },
  kh: { unit: "dKH" },
  ca: { unit: "ppm" },
  mg: { unit: "ppm" },
  k: { unit: "ppm" },
  sr: { unit: "ppm" },
  i: { unit: "ppb" },
  fe: { unit: "ppb" },
  nh3: { unit: "ppm" },
  nh4: { unit: "ppm" },
  no2: { unit: "ppm" },
  no3: { unit: "ppm" },
  po4: { unit: "ppm" },
  o2: { unit: "mg/L" },
  // Light: no usual band, it depends on the corals and on the hour
  par: { unit: "µmol/s·m²", unit_pattern: /^([\u00b5\u03bcu]mol|par$|ppfd$)/i },
  lux: { unit: "lx", device_class: "illuminance" },
  kelvin: { unit: "K" },
};

/** Looks of a value: the bar with its marker, or a dial with a needle. */
export const DISPLAY_STYLES = ["bar", "gauge"] as const;
export type DisplayStyle = (typeof DISPLAY_STYLES)[number];

/** Page-wide: the catalog is asked once, whatever the number of cards. */
let catalog_loading: Promise<boolean> | null = null;

/**
 * Complete the built-in tables with the `parameters` catalog of the
 * integration. Asked once per page; asked again after a failure.
 *
 * @returns true when the tables changed
 */
export function load_catalog(hass: any): Promise<boolean> {
  if (!catalog_loading) {
    catalog_loading = fetch_parameters_catalog(hass).then((view) => {
      const count = view
        ? apply_parameters_catalog(view, CHEMISTRIES, DEFAULT_RANGES)
        : 0;
      if (count === 0) catalog_loading = null;
      return count > 0;
    });
  }
  return catalog_loading;
}

/** Forget what was loaded (tests). */
export function reset_catalog(): void {
  catalog_loading = null;
}

/**
 * One chemistry followed and the entity its value is read from (its
 * `source`). A reeftank chemistry sensor or a ReefDose head keeps its own
 * results and is editable; any other sensor (a probe) is read-only.
 */
export interface FollowedParameter {
  chemistry: string;
  source: string;
  name?: string;
  ranges?: number[];
  /** Colours of the five zones, see zone_colors(). */
  colors?: Array<string | null>;
}

/**
 * What a `parameters` entry may change on a followed chemistry when an
 * aquarium is set: where it is read from, how it is named, its zones, or
 * `hide` to drop it. Everything it leaves out is kept from the aquarium.
 */
export interface ParameterOverride {
  chemistry: string;
  source?: string;
  name?: string;
  ranges?: number[];
  /** Colours of the five zones, see zone_colors(). */
  colors?: Array<string | null>;
  hide?: boolean;
}

export interface ParametersConfig {
  /** Id of the aquarium followed (the `aquarium` attribute of its sensors). */
  aquarium?: string;
  /**
   * Chemistries in the order they are shown; the ones it leaves out come
   * after, in their usual order. Without it the order is the one of
   * `parameters` (no aquarium) or the alphabetical one (aquarium).
   */
  order?: string[];
  title?: string;
  days?: number;
  /**
   * Tiles side by side (1 to MAX_COLUMNS); as many as fit on a phone. Without it: two, one on a phone.
   */
  columns?: number;
  /** How a value is shown: `bar` (default) or `gauge`. */
  display_style?: DisplayStyle;
  /** Water the usual bounds are taken for; the aquarium's by default. */
  water?: Water;
  /** Minimum, average and maximum over the window (default true). */
  stats?: boolean;
  /** Shade what is under the curves (default true). */
  graph_fill?: boolean;
  /** Colours of the five zones of every parameter. */
  colors?: Array<string | null>;
  parameters?: Array<FollowedParameter | ParameterOverride | LegacyParameter>;
}

/** Most tiles side by side. */
export const MAX_COLUMNS = 6;

/** The columns set, within bounds; null when automatic. */
export function config_columns(config: ParametersConfig): number | null {
  const n = Math.round(Number(config.columns ?? NaN));
  return n >= 1 ? Math.min(n, MAX_COLUMNS) : null;
}

/** The entity-keyed shape earlier versions configured; still accepted. */
interface LegacyParameter {
  parameter?: string;
  entity?: string;
  name?: string;
  ranges?: number[];
  /** Colours of the five zones, see zone_colors(). */
  colors?: Array<string | null>;
}

/** Sensor of a ReefDose head listing its test results. */
const LAST_MEASUREMENT = "regulation_last_measurement";

/** The chemistry a ReefDose head regulates, from its last results. */
function head_chemistry(hass: any, entity_id: string): string | undefined {
  const measurements = hass?.states?.[entity_id]?.attributes?.measurements;
  return Array.isArray(measurements)
    ? measurements[measurements.length - 1]?.parameter
    : undefined;
}

/**
 * The entities that may be bound to a chemistry, best first.
 *
 * The aquarium's own reeftank sensor of the chemistry (the canonical,
 * editable, "manual" source) and a ReefDose head regulating it come first;
 * then any probe matching the chemistry's `device_class` (temperature, pH,
 * ORP) or, failing that, its unit (a KH/Ca/... monitor). The editor offers
 * this short list, and still lets any entity be picked by hand.
 */
export function compatible_entities(hass: any, chemistry: string): string[] {
  const meta = CHEMISTRIES[chemistry];
  const exact: string[] = [];
  // Probes naming the chemistry ("Seneye Ammonia NH3", sensor.tank_o2) come
  // before those that only share its unit: many sensors read in ppm, and the
  // first one by name was picked for NH3 / NH4 whatever it measured.
  const named: string[] = [];
  const probes: string[] = [];
  const token = chemistry_token(chemistry);
  for (const [entity_id, entry] of Object.entries<any>(hass?.entities ?? {})) {
    const attributes = hass?.states?.[entity_id]?.attributes;
    if (!attributes) continue;
    // A reeftank chemistry sensor or a ReefDose head is an exact source of
    // one chemistry only; it is never offered as a generic probe of another.
    const is_reeftank =
      entry?.platform === "reeftank" && attributes.reef_parameter;
    const is_head =
      entry?.platform === "redsea" &&
      entry?.translation_key === LAST_MEASUREMENT;
    if (is_reeftank || is_head) {
      const own = is_reeftank
        ? attributes.reef_parameter
        : head_chemistry(hass, entity_id);
      if (own === chemistry) exact.push(entity_id);
      continue;
    }
    const unit = attributes.unit_of_measurement;
    const matches =
      (meta?.device_class && attributes.device_class === meta.device_class) ||
      (meta?.unit && unit === meta.unit) ||
      (meta?.unit_pattern?.test(String(unit ?? "")) ?? false);
    const says_it =
      token !== null &&
      // "par" and "lux" are also words: only trusted along with their unit
      (matches || !LIGHT.has(chemistry)) &&
      entity_id.startsWith("sensor.") &&
      Number.isFinite(Number(hass?.states?.[entity_id]?.state)) &&
      (token.test(entity_id.slice(7)) ||
        token.test(String(attributes.friendly_name ?? "")));
    if (says_it) named.push(entity_id);
    else if (matches) probes.push(entity_id);
  }
  return [...exact.sort(), ...named.sort(), ...probes.sort()];
}

/** Light readings: named by a word, not by a formula. */
const LIGHT: ReadonlySet<string> = new Set(["par", "lux", "kelvin"]);

/**
 * Pattern finding a chemistry written as a word of an entity id or a name,
 * for the formulas (nh3, no3, po4, o2...) and the light readings only: "ca"
 * or "k" would match far too much. Underscores and digits are not word boundaries here, so `o2` is
 * not found in `co2`, nor `nh3` in `nh34`.
 */
function chemistry_token(chemistry: string): RegExp | null {
  if (!/^[a-z]{1,2}\d$/.test(chemistry) && !LIGHT.has(chemistry)) return null;
  return new RegExp(`(^|[^a-z0-9])${chemistry}([^a-z0-9]|$)`, "i");
}

/**
 * The aquariums reeftank backs, `{ id, name }` by name.
 *
 * The id is the one its chemistry sensors carry, not the name: an aquarium
 * can be renamed, and an entity id renamed by hand, without the card losing
 * what it follows. The name is only what the editor shows.
 */
export function aquariums(hass: any): Array<{ id: string; name: string }> {
  const found = new Map<string, string>();
  for (const [entity_id, entry] of Object.entries<any>(hass?.entities ?? {})) {
    if (entry?.platform !== "reeftank") continue;
    const attributes = hass?.states?.[entity_id]?.attributes;
    const id = attributes?.aquarium;
    if (!id || !attributes?.reef_parameter || found.has(id)) continue;
    const device = hass?.devices?.[entry?.device_id];
    found.set(id, String(device?.name_by_user || device?.name || id));
  }
  return [...found]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The name an aquarium's device goes by, its id when it has none. */
export function aquarium_name(hass: any, aquarium: string): string {
  return aquariums(hass).find((a) => a.id === aquarium)?.name ?? aquarium;
}

/** The devices placed in an aquarium, as its chemistry sensors report them. */
function aquarium_devices(hass: any, aquarium: string): Set<string> {
  for (const [entity_id, entry] of Object.entries<any>(hass?.entities ?? {})) {
    if (entry?.platform !== "reeftank") continue;
    const attributes = hass?.states?.[entity_id]?.attributes;
    if (attributes?.aquarium !== aquarium) continue;
    if (Array.isArray(attributes?.device_ids))
      return new Set(attributes.device_ids.map(String));
  }
  return new Set();
}

/**
 * The chemistries to follow by default: those an integration already backs,
 * each bound to its canonical source. Reeftank is the canonical home of a
 * water test, so its sensors are taken first and the view works without the
 * redsea integration; a regulated ReefDose head is taken for a chemistry
 * reeftank does not cover, so a chemistry never shows up twice.
 *
 * Given an aquarium, only what belongs to it is kept: the sensors filed
 * against it, and the heads among the devices it has placed. Without one,
 * the first sensor found wins for each chemistry, whichever tank it is in.
 */
export function auto_follow(hass: any, aquarium?: string): FollowedParameter[] {
  const out: FollowedParameter[] = [];
  const seen = new Set<string>();
  for (const [entity_id, entry] of Object.entries<any>(hass?.entities ?? {})) {
    if (entry?.platform !== "reeftank") continue;
    const attributes = hass?.states?.[entity_id]?.attributes;
    if (aquarium && attributes?.aquarium !== aquarium) continue;
    const chemistry = attributes?.reef_parameter;
    if (!chemistry || seen.has(chemistry)) continue;
    seen.add(chemistry);
    out.push({ chemistry, source: entity_id });
  }
  const placed = aquarium ? aquarium_devices(hass, aquarium) : null;
  for (const [entity_id, entry] of Object.entries<any>(hass?.entities ?? {})) {
    if (entry?.platform !== "redsea") continue;
    if (entry?.translation_key !== LAST_MEASUREMENT) continue;
    if (placed && !placed.has(String(entry?.device_id))) continue;
    const chemistry = head_chemistry(hass, entity_id);
    if (!chemistry || seen.has(chemistry)) continue;
    seen.add(chemistry);
    out.push({ chemistry, source: entity_id });
  }
  return out.sort((a, b) => a.chemistry.localeCompare(b.chemistry));
}

/** A `parameters` entry read as an override: only `chemistry` is required. */
export function normalise_override(entry: any): ParameterOverride | null {
  if (!entry) return null;
  const chemistry = entry.chemistry ?? entry.parameter;
  if (typeof chemistry !== "string") return null;
  const source = entry.source ?? entry.entity;
  const out: ParameterOverride = { chemistry };
  if (typeof source === "string") out.source = source;
  if (entry.name) out.name = entry.name;
  if (entry.ranges) out.ranges = entry.ranges;
  if (Array.isArray(entry.colors)) out.colors = entry.colors;
  if (entry.hide) out.hide = true;
  return out;
}

/**
 * The chemistries a configuration ends up following.
 *
 * With an aquarium, the aquarium's own list is the base and `parameters`
 * only changes it, entry by entry; an override with no source of its own and
 * no chemistry to attach to is dropped, as there would be nothing to read.
 * Without one, the configured list replaces the defaults, as it always did.
 */
export function resolve_parameters(
  hass: any,
  config: ParametersConfig,
): FollowedParameter[] {
  const listed = config?.parameters;
  if (!config?.aquarium) {
    const configured = listed?.map(normalise);
    return apply_order(
      (configured ?? auto_follow(hass)).filter(
        (p): p is FollowedParameter => p !== null && p !== undefined,
      ),
      config?.order,
    );
  }
  const followed = new Map<string, FollowedParameter>();
  for (const entry of auto_follow(hass, config.aquarium))
    followed.set(entry.chemistry, entry);
  for (const entry of listed ?? []) {
    const override = normalise_override(entry);
    if (!override) continue;
    if (override.hide) {
      followed.delete(override.chemistry);
      continue;
    }
    const base = followed.get(override.chemistry);
    const merged: FollowedParameter = {
      ...(base ?? {}),
      chemistry: override.chemistry,
      source: override.source ?? base?.source ?? "",
    };
    if (override.name !== undefined) merged.name = override.name;
    if (override.ranges !== undefined) merged.ranges = override.ranges;
    if (override.colors !== undefined) merged.colors = override.colors;
    if (!merged.source) continue;
    followed.set(override.chemistry, merged);
  }
  return apply_order(
    [...followed.values()].sort((a, b) =>
      a.chemistry.localeCompare(b.chemistry),
    ),
    config.order,
  );
}

/**
 * Put the followed chemistries in the configured order.
 *
 * The ones `order` names come first, in its order; the others keep their
 * place relative to each other after them, so a chemistry tested for the
 * first time still shows up, at the end. A missing or malformed `order`
 * changes nothing.
 */
export function apply_order(
  followed: FollowedParameter[],
  order: unknown,
): FollowedParameter[] {
  if (!Array.isArray(order) || order.length === 0) return followed;
  const rank = new Map<string, number>();
  order.forEach((chemistry, index) => {
    if (typeof chemistry === "string" && !rank.has(chemistry))
      rank.set(chemistry, index);
  });
  const last = order.length;
  // Array.prototype.sort is stable: the unranked keep their relative order
  return [...followed].sort(
    (a, b) => (rank.get(a.chemistry) ?? last) - (rank.get(b.chemistry) ?? last),
  );
}

/** A legacy `{ parameter, entity }` entry read as `{ chemistry, source }`. */
export function normalise(entry: any): FollowedParameter | null {
  if (!entry) return null;
  const chemistry = entry.chemistry ?? entry.parameter;
  const source = entry.source ?? entry.entity;
  if (typeof chemistry !== "string" || typeof source !== "string") return null;
  const out: FollowedParameter = { chemistry, source };
  if (entry.name) out.name = entry.name;
  if (entry.ranges) out.ranges = entry.ranges;
  if (Array.isArray(entry.colors)) out.colors = entry.colors;
  return out;
}

/** The water whose usual bounds a configuration goes by. */
export function config_water(hass: any, config: ParametersConfig): Water {
  return (
    parse_water(config?.water) ??
    (config?.aquarium
      ? aquarium_water(hass, { aquarium: config.aquarium })
      : null) ??
    "marine"
  );
}

/** The usual bounds of a chemistry in a water, in the unit of its source. */
export function usual_ranges(
  hass: any,
  chemistry: string,
  source: string,
  water: Water = "marine",
): number[] | null {
  const ranges = water_ranges(chemistry, water, DEFAULT_RANGES);
  return (
    ranges &&
    convert_ranges(
      ranges,
      CHEMISTRIES[chemistry]?.unit,
      hass?.states?.[source]?.attributes?.unit_of_measurement,
    )
  );
}

/**
 * Zones of a chemistry: its source entity's own `ranges`, else the configured
 * ones, else the usual ones for that chemistry in that water. Configured
 * bounds that are not in order (being typed) give no zones at all.
 */
export function parameter_ranges(
  hass: any,
  followed: FollowedParameter,
  water: Water = "marine",
): number[] | null {
  const own = parse_ranges(hass?.states?.[followed.source]?.attributes?.ranges);
  if (own) return own;
  const configured = parse_ranges(followed.ranges);
  if (configured) return ascending(configured) ? configured : null;
  return usual_ranges(hass, followed.chemistry, followed.source, water);
}

/**
 * The scale the gauge spans: the acceptable band padded by a quarter on each
 * side, so the danger zones stay visible. The scale is not configurable; it
 * only follows the bounds. A value past the ends widens it to stay in view.
 */
export function gauge_scale(
  ranges: number[],
  value?: number,
): [number, number] {
  const [lo, , , hi] = ranges as [number, number, number, number];
  const span = hi - lo || Math.abs(hi) || 1;
  // A concentration cannot go below zero: when the bounds are all positive,
  // the padding stops at 0 instead of showing a meaningless -0.01 ppm.
  let min = lo >= 0 ? Math.max(0, lo - span * 0.25) : lo - span * 0.25;
  let max = hi + span * 0.25;
  if (Number.isFinite(value)) {
    min = Math.min(min, value as number);
    max = Math.max(max, value as number);
  }
  return [min, max];
}

/** Position of a value on a scale, clamped to 0..100 %. */
export function scale_pct(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

/**
 * Which way a series of values is heading: the recent third compared with the
 * oldest third, flat inside a relative dead-band. Null with too few points.
 */
export function trend(
  values: number[],
  deadband = 0.04,
): "up" | "down" | "flat" | null {
  const v = values.filter((x) => Number.isFinite(x));
  if (v.length < 2) return null;
  const n = Math.max(1, Math.floor(v.length / 3));
  const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  const first = avg(v.slice(0, n));
  const last = avg(v.slice(-n));
  const rel = (last - first) / (Math.abs(first) || 1);
  if (rel > deadband) return "up";
  if (rel < -deadband) return "down";
  return "flat";
}

/** The bare device the card elements expect, for an entity id. */
function host(entity_id: string): any {
  return {
    entities: { [entity_id]: { entity_id } },
    parent_entities: {},
    config: { color: "255,255,255", alpha: 0.7 },
    masterOn: true,
    is_on: () => true,
  };
}

export class ReefParametersCard extends LitElement {
  /** Offers to reload the page when the card was updated. */
  readonly card_update = watch_card_update(this);

  static override styles = css`
    :host {
      display: block;
      --rp-hair: var(--divider-color, rgba(130, 130, 130, 0.22));
    }
    ha-card {
      padding: 10px 12px 12px;
    }
    h1 {
      font-size: 17px;
      font-weight: 600;
      margin: 6px 4px 10px;
    }
    .grid {
      display: grid;
      /* minmax(0, 1fr): let the columns shrink to the card, so the right
         column never spills out over a neighbouring card. */
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 10px;
    }
    @media (max-width: 500px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }
    /* The columns asked for, whatever the width: the tiles get lighter when
       they are narrow (container queries below). */
    .grid.columns {
      grid-template-columns: repeat(var(--rp-columns), minmax(0, 1fr));
    }
    /* On a phone, as many of them as fit. */
    @media (max-width: 500px) {
      .grid.columns {
        grid-template-columns: repeat(
          auto-fill,
          minmax(
            max(
              min(150px, 100%),
              (100% - (var(--rp-columns) - 1) * 10px) / var(--rp-columns) -
                0.5px
            ),
            1fr
          )
        );
      }
    }
    .grid.columns .parameter {
      container-type: inline-size;
    }
    .parameter {
      position: relative;
      border: 1px solid var(--rp-hair);
      border-radius: 14px;
      padding: 11px 12px 12px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      /* Stay inside the grid cell and clip the hidden data feeder. */
      min-width: 0;
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .name {
      font-weight: 600;
      font-size: 13.5px;
      flex: 1;
    }
    .src {
      font-size: 10.5px;
      color: var(--secondary-text-color);
      background: color-mix(
        in srgb,
        var(--secondary-text-color) 13%,
        transparent
      );
      padding: 2px 7px;
      border-radius: 999px;
    }
    .value {
      display: flex;
      align-items: baseline;
      gap: 4px;
      font-variant-numeric: tabular-nums;
    }
    .value b {
      font-size: 24px;
      font-weight: 680;
      letter-spacing: -0.02em;
    }
    .value .unit {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    /* The colour of the zone the value is in, set on the tile. */
    .value.danger b,
    .value.acceptable b,
    .value.desired b {
      color: var(--rp-zone);
    }
    .gauge {
      position: relative;
      height: 11px;
      border-radius: 999px;
      overflow: hidden;
      display: flex;
    }
    .gauge i {
      height: 100%;
    }
    .dial {
      position: relative;
      width: 100%;
      max-width: 210px;
      margin: 0 auto;
    }
    .dial svg {
      display: block;
      width: 100%;
    }
    .dial .needle {
      fill: var(--primary-text-color);
      stroke: var(--card-background-color, #fff);
      stroke-width: 1;
    }
    /* The value stands in the dial, its unit under it: a long one
       (µmol/s·m²) has no room beside the number. */
    .dial .value {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      flex-direction: column;
      align-items: center;
      gap: 0;
      line-height: 1.1;
      pointer-events: none;
    }
    .stats {
      display: flex;
      justify-content: space-between;
      gap: 6px;
      font-variant-numeric: tabular-nums;
    }
    .stats div {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }
    .stats div:first-child {
      align-items: flex-start;
    }
    .stats div:last-child {
      align-items: flex-end;
    }
    .stats span {
      font-size: 10px;
      color: var(--secondary-text-color);
    }
    .stats b {
      font-size: 13px;
      font-weight: 600;
    }
    .stats time {
      font-size: 9px;
      color: var(--secondary-text-color);
    }
    /* In a narrow tile the dates go on two lines, not over each other */
    .stats div:last-child time {
      text-align: right;
    }
    .marker {
      position: absolute;
      top: -3px;
      width: 4px;
      height: calc(100% + 6px);
      border-radius: 3px;
      background: var(--primary-text-color);
      transform: translateX(-50%);
      box-shadow: 0 0 0 2px var(--card-background-color, #fff);
    }
    .scale {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
      margin-top: -2px;
    }
    .foot {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    /* Hidden data feeder: the history chart fetches the series, the clean
       sparkline below is drawn from its points. */
    .feed {
      position: absolute;
      top: 0;
      left: 0;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .spark-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: stretch;
      gap: 4px;
    }
    /* Min/max of the plotted series, so the amplitude of the trend is read. */
    .spark-scale {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-size: 9px;
      line-height: 1;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .spark {
      flex: 1;
      height: 30px;
      min-width: 0;
      cursor: pointer;
      display: block;
    }
    .spark .fill {
      opacity: 0.2;
    }
    .spark.empty {
      height: 30px;
    }
    .trend {
      font-size: 15px;
      line-height: 1;
      width: 18px;
      text-align: center;
      color: var(--secondary-text-color);
    }
    .trend.desired,
    .trend.acceptable,
    .trend.danger {
      color: var(--rp-zone);
    }
    button {
      border: 1px solid
        color-mix(in srgb, var(--primary-color) 30%, var(--rp-hair));
      background: none;
      cursor: pointer;
      color: var(--primary-color);
      border-radius: 8px;
      padding: 3px 9px;
      font-size: 12px;
      font-weight: 600;
    }
    /* Narrow tiles: no dates nor source, then no average nor target */
    @container (max-width: 135px) {
      .src,
      .stats time {
        display: none;
      }
      .value {
        flex-wrap: wrap;
      }
      .value b {
        font-size: 20px;
      }
      /* No room in the dial: the value goes under it */
      .dial .value {
        position: static;
      }
      .foot {
        flex-wrap: wrap;
        gap: 4px;
      }
    }
    @container (max-width: 100px) {
      .name {
        font-size: 11px;
        overflow-wrap: anywhere;
      }
      .value b {
        font-size: 17px;
      }
      .value .unit {
        font-size: 10px;
      }
      .stats b {
        font-size: 11px;
      }
      .stats div:nth-child(2),
      .scale span:nth-child(2) {
        display: none;
      }
    }
    dialog {
      border: none;
      border-radius: 12px;
      padding: 0;
      width: min(480px, 92vw);
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.4);
    }
    dialog header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      font-weight: 600;
    }
    dialog reef-measurement-history {
      padding: 0 12px 12px 12px;
    }
    .empty {
      padding: 12px 4px;
      color: var(--secondary-text-color);
    }
  `;

  static override get properties() {
    return { _editing: { state: true } };
  }

  /** Entity whose results are being edited, "" when none. */
  _editing: string = "";
  private _config: ParametersConfig = {};
  private _hass: any = null;
  private _charts = new Map<string, any>();

  setConfig(config: ParametersConfig): void {
    if (config?.parameters !== undefined && !Array.isArray(config.parameters))
      throw new Error("parameters must be a list");
    this._config = { ...(config ?? {}) };
    this._charts.clear();
    this.requestUpdate();
  }

  set hass(hass: any) {
    const first = !this._hass;
    this._hass = hass;
    for (const chart of this._charts.values()) chart.hass = hass;
    // The zones and units come from the catalog once the page knows them
    if (first && hass)
      void load_catalog(hass).then((changed) => {
        if (changed) this.requestUpdate();
      });
    this.requestUpdate();
  }

  get hass(): any {
    return this._hass;
  }

  getCardSize(): number {
    const columns = config_columns(this._config) ?? 2;
    return 1 + 2 * Math.ceil(this.parameters().length / columns);
  }

  static getStubConfig(hass: any): ParametersConfig {
    // One aquarium to follow beats a frozen list: a chemistry tested later
    // then shows up by itself.
    const [first] = aquariums(hass);
    return first ? { aquarium: first.id } : { parameters: auto_follow(hass) };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("reef-parameters-card-editor");
  }

  /** Chemistries followed: the aquarium's, the configured ones, or both. */
  parameters(): FollowedParameter[] {
    return resolve_parameters(this._hass, this._config);
  }

  /** Heading: the configured title, else the followed aquarium's name. */
  private _title(): string {
    if (this._config.title) return this._config.title;
    const title = i18n._("parameters_title");
    return this._config.aquarium
      ? `${title} — ${aquarium_name(this._hass, this._config.aquarium)}`
      : title;
  }

  /** Whether the entity holds the results itself (reeftank sensor or head). */
  keeps_results(entity_id: string): boolean {
    return Array.isArray(
      this._hass?.states?.[entity_id]?.attributes?.measurements,
    );
  }

  /**
   * Whether the curve is made of the tests kept by the entity. A reeftank
   * sensor following a monitor (`source_entity`) moves with it between two
   * tests: its curve is then the recorder's, like a probe's.
   */
  private _from_tests(entity_id: string): boolean {
    return (
      this.keeps_results(entity_id) &&
      !this._hass?.states?.[entity_id]?.attributes?.source_entity
    );
  }

  private _chart_key(
    followed: FollowedParameter,
    ranges: number[] | null,
  ): string {
    return JSON.stringify([
      followed,
      ranges,
      this._from_tests(followed.source),
    ]);
  }

  /** Window of the charts, in days. */
  private _days(): number {
    return Number(this._config.days) > 0 ? Number(this._config.days) : 90;
  }

  /** The data feeder of a parameter's curve, built once. */
  chart(followed: FollowedParameter, ranges: number[] | null): any {
    const key = this._chart_key(followed, ranges);
    let chart = this._charts.get(key);
    if (!chart) {
      const conf: Record<string, unknown> = {
        type: "history-chart",
        entities: [{ entity: followed.source }],
        hours: this._days() * 24,
        extremes: true,
        baseline: "min",
        hide_empty: false,
        css: { display: "block", width: "100%", height: "100%" },
      };
      if (this._from_tests(followed.source))
        conf.points_attribute = "measurements";
      chart = MyElement.create_element(
        this._hass,
        conf as any,
        host(followed.source),
      );
      this._charts.set(key, chart);
    }
    return chart;
  }

  /** Zone a value falls in, for its colour. */
  static zone(value: number, ranges: number[] | null): string {
    const index = zone_index(value, ranges);
    if (index === null) return "";
    return ["danger", "acceptable", "desired", "acceptable", "danger"][
      index
    ] as string;
  }

  private _name(followed: FollowedParameter): string {
    if (followed.name) return followed.name;
    const key = "parameter_" + followed.chemistry;
    const label = i18n._(key);
    if (label && label !== key && !label.includes(key)) return label;
    return followed.chemistry.toUpperCase();
  }

  /** A short label of where the value comes from (the integration). */
  private _source_label(followed: FollowedParameter): string {
    return String(this._hass?.entities?.[followed.source]?.platform ?? "");
  }

  /** Colours of the zones of a parameter: its own, the card's, the theme's. */
  private _colors(followed: FollowedParameter): string[] {
    return zone_colors(followed.colors, this._config.colors);
  }

  /** Open Home Assistant's more-info dialog for the source entity. */
  private _more_info(entity_id: string): void {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: entity_id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** The samples loaded for a parameter, oldest first. */
  private _points(followed: FollowedParameter, ranges: number[] | null): any[] {
    const chart = this._charts.get(this._chart_key(followed, ranges));
    const points = chart?.series?.[0]?.points;
    return Array.isArray(points)
      ? points.filter((p: any) => Number.isFinite(p?.v))
      : [];
  }

  /**
   * A clean sparkline of the loaded series, clickable. Each part of the curve
   * takes the colour of the zone its values are in, through a vertical
   * gradient laid on the scale of the curve; what is under it has, from left
   * to right, the colour of the curve above.
   */
  private _sparkline(followed: FollowedParameter, ranges: number[] | null) {
    const open = () => this._more_info(followed.source);
    const vs = this._points(followed, ranges).map((p) => p.v as number);
    if (vs.length < 2) {
      return html`<svg class="spark empty" @click=${open}></svg>`;
    }
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const span = hi - lo || 1;
    const w = 100;
    const h = 30;
    const y = (v: number) => h - 3 - ((v - lo) / span) * (h - 6);
    const d = vs
      .map(
        (v, i) =>
          `${((i / (vs.length - 1)) * w).toFixed(1)},${y(v).toFixed(1)}`,
      )
      .join(" ");
    const id = `rp-gradient-${followed.chemistry.replace(/[^\w-]/g, "_")}`;
    const paint = (gradient: string) =>
      ranges ? `url(#${gradient})` : "var(--secondary-text-color,#8a93a5)";
    const filled = this._config.graph_fill !== false;
    return html`<div class="spark-wrap">
      <svg
        class="spark"
        viewBox="0 0 ${w} ${h}"
        preserveAspectRatio="none"
        @click=${open}
      >
        ${ranges ? this._gradient(id, ranges, this._colors(followed), y) : nothing}
        ${
          ranges && filled
            ? svg`<linearGradient id="${id}-area" gradientUnits="userSpaceOnUse"
                x1="0" x2=${w} y1="0" y2="0">
                ${area_stops(
                  vs,
                  gradient_stops(ranges, this._colors(followed)),
                ).map(
                  ({ offset, color }) =>
                    svg`<stop offset=${offset} style="stop-color:${color}"></stop>`,
                )}
              </linearGradient>`
            : nothing
        }
        ${
          filled
            ? svg`<polygon class="fill" points="0,${h} ${d} ${w},${h}"
                fill=${paint(`${id}-area`)}></polygon>`
            : nothing
        }
        <polyline
          points=${d}
          fill="none"
          stroke=${paint(id)}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      ${
        this._config.stats === false
          ? html`<div class="spark-scale">
              <span>${this._round(hi)}</span>
              <span>${this._round(lo)}</span>
            </div>`
          : nothing
      }
    </div>`;
  }

  /**
   * The gradient of a curve, in its own coordinates: it runs from the lowest
   * stop to the highest one, wherever they fall outside the drawing, so that
   * a colour always means the same value whatever the curve spans.
   */
  private _gradient(
    id: string,
    ranges: number[],
    colors: string[],
    y: (value: number) => number,
  ) {
    const stops = gradient_stops(ranges, colors);
    const first = (stops[0] as { value: number }).value;
    const last = (stops[stops.length - 1] as { value: number }).value;
    return svg`<linearGradient id=${id} gradientUnits="userSpaceOnUse"
      x1="0" x2="0" y1=${y(first)} y2=${y(last)}>
      ${stops.map(
        ({ value, color }) =>
          svg`<stop offset=${(value - first) / (last - first)} style="stop-color:${color}"></stop>`,
      )}
    </linearGradient>`;
  }

  /** Lowest, average and highest value of the window, with their dates. */
  private _stats(followed: FollowedParameter, ranges: number[] | null) {
    if (this._config.stats === false) return nothing;
    // The recorder's first sample is the state the window opened on, dated
    // from its last change: it only counts from the start of the window.
    const start = Date.now() - this._days() * 86400000;
    const stats = series_stats(
      this._points(followed, ranges).map((p) => ({
        ...p,
        t: Math.max(start, p.t ?? start),
      })),
      !this._from_tests(followed.source),
    );
    if (!stats) return nothing;
    const cell = (label: string, value: number, at?: number) =>
      html`<div>
        <span>${label}</span><b>${ReefParametersCard.precise(value)}</b>
        ${at === undefined ? nothing : html`<time>${this._when(at)}</time>`}
      </div>`;
    return html`<div class="stats">
      ${cell(i18n._("parameters_min"), stats.min, stats.min_at)}
      ${cell(i18n._("parameters_avg"), stats.avg)}
      ${cell(i18n._("parameters_max"), stats.max, stats.max_at)}
    </div>`;
  }

  /** Short date and time of a sample. */
  private _when(at: number): string {
    return new Date(at).toLocaleString(this._hass?.language, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /** Rounds a statistic: 0.012, 6.98, 27.7, 432. */
  static precise(x: number): number {
    const a = Math.abs(x);
    return Number(x.toFixed(a < 1 ? 3 : a < 10 ? 2 : a < 100 ? 1 : 0));
  }

  /** Rounds a scale label to a sensible precision for its magnitude. */
  private _round(x: number): number {
    const a = Math.abs(x);
    const digits = a < 1 ? 2 : a < 100 ? 1 : 0;
    return Number(x.toFixed(digits));
  }

  /** The five zones on the scale of the gauge: start and end in %, colour. */
  private _bands(ranges: number[], colors: string[], min: number, max: number) {
    const cuts = [min, ...ranges, max].map((v) => scale_pct(v, min, max));
    return colors.map((color, i) => ({
      from: cuts[i] as number,
      to: cuts[i + 1] as number,
      color,
    }));
  }

  /** Ends of the scale and middle of the desired band, under a gauge. */
  private _scale(ranges: number[], min: number, max: number) {
    const target = this._round(
      ((ranges[1] as number) + (ranges[2] as number)) / 2,
    );
    return html`<div class="scale">
      <span>${this._round(min)}</span>
      <span>${i18n._("parameters_target")} ${target}</span>
      <span>${this._round(max)}</span>
    </div>`;
  }

  /** The zone bar: proportional bands with a marker at the value, the band
      the value is in at full colour, the others dimmed. */
  private _gauge(value: number, ranges: number[], colors: string[]) {
    const [min, max] = gauge_scale(ranges, value);
    const active = zone_index(value, ranges);
    return html`<div class="gauge">
        ${this._bands(ranges, colors, min, max).map(
          ({ from, to, color }, zone) =>
            html`<i
              class="${zone === active ? "active" : ""}"
              style="width:${to - from}%;background:${
                zone === active
                  ? color
                  : `color-mix(in srgb, ${color} 24%, transparent)`
              }"
            ></i>`,
        )}
        ${
          Number.isFinite(value)
            ? html`<div
                class="marker"
                style="left:${scale_pct(value, min, max)}%"
              ></div>`
            : nothing
        }
      </div>
      ${this._scale(ranges, min, max)}`;
  }

  /** The dial: the same zones on a half circle, a needle at the value. */
  private _dial(
    value: number,
    ranges: number[],
    colors: string[],
    reading: unknown,
  ) {
    const [min, max] = gauge_scale(ranges, value);
    const r = 42;
    const point = (pct: number) => {
      const a = Math.PI * (1 - pct / 100);
      return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 - r * Math.sin(a)).toFixed(2)}`;
    };
    return html`<div class="dial">
        <svg viewBox="0 0 100 52" aria-hidden="true">
          ${this._bands(ranges, colors, min, max)
            .filter(({ from, to }) => to > from)
            .map(
              ({ from, to, color }) =>
                svg`<path d="M${point(from)} A${r} ${r} 0 0 1 ${point(to)}" fill="none"
                  stroke-width="10" style="stroke:${color}"></path>`,
            )}
          ${
            Number.isFinite(value)
              ? svg`<path class="needle" d="M5.5 50 L15 47.2 A2.9 2.9 0 1 1 15 52.8 Z"
                  transform="rotate(${1.8 * scale_pct(value, min, max)} 50 50)"></path>`
              : nothing
          }
        </svg>
        ${reading}
      </div>
      ${this._scale(ranges, min, max)}`;
  }

  /** The trend arrow, from the series the sparkline loaded, zone-coloured. */
  private _trend(followed: FollowedParameter, ranges: number[] | null) {
    const dir = trend(this._points(followed, ranges).map((p) => p.v));
    if (!dir) return nothing;
    const symbol = { up: "↑", down: "↓", flat: "≈" }[dir];
    const value = Number(this._hass?.states?.[followed.source]?.state);
    const zone = ReefParametersCard.zone(value, ranges);
    return html`<span class="trend ${zone}">${symbol}</span>`;
  }

  private _render_parameter(followed: FollowedParameter, water: Water) {
    const state = this._hass?.states?.[followed.source];
    const ranges = parameter_ranges(this._hass, followed, water);
    const colors = this._colors(followed);
    const value = Number(state?.state);
    const zone = zone_index(value, ranges);
    const unit = state?.attributes?.unit_of_measurement ?? "";
    const editable = this.keeps_results(followed.source);
    const source = this._source_label(followed);
    const reading = html`<div
      class="value ${ReefParametersCard.zone(value, ranges)}"
    >
      ${
        Number.isFinite(value)
          ? html`<b>${value}</b><span class="unit">${unit}</span>`
          : html`<b>–</b>`
      }
    </div>`;
    return html`<div
      class="parameter"
      style=${zone === null ? "" : `--rp-zone:${colors[zone]}`}
    >
      <div class="head">
        <span class="name">${this._name(followed)}</span>
        ${source ? html`<span class="src">${source}</span>` : nothing}
      </div>
      ${
        ranges && this._config.display_style === "gauge"
          ? this._dial(value, ranges, colors, reading)
          : html`${reading}
            ${ranges ? this._gauge(value, ranges, colors) : nothing}`
      }
      ${state ? this._stats(followed, ranges) : nothing}
      <div class="foot">
        ${state ? html`<div class="feed">${this.chart(followed, ranges)}</div>` : nothing}
        ${state ? this._sparkline(followed, ranges) : nothing}
        ${state ? this._trend(followed, ranges) : nothing}
        ${
          editable
            ? html`<button
                title=${i18n._("measurement_history")}
                @click=${() => this.edit(followed.source)}
              >
                ${i18n._("measurement_history_add")}
              </button>`
            : nothing
        }
      </div>
    </div>`;
  }

  /** Open the results of an entity, to add, correct or delete one. */
  edit(entity_id: string): void {
    this._editing = entity_id;
    void this.updateComplete.then(() => {
      const dialog = this.shadowRoot?.querySelector("dialog") as any;
      if (dialog && !dialog.open) {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      }
    });
  }

  close(): void {
    const dialog = this.shadowRoot?.querySelector("dialog") as any;
    if (dialog?.open && typeof dialog.close === "function") dialog.close();
    else dialog?.removeAttribute?.("open");
    this._editing = "";
  }

  override render() {
    const parameters = this.parameters();
    const water = config_water(this._hass, this._config);
    const columns = config_columns(this._config);
    return html`<ha-card>
      <h1>${this._title()}</h1>
      ${
        parameters.length
          ? html`<div
              class="grid ${columns ? "columns" : ""}"
              style=${columns ? `--rp-columns:${columns}` : ""}
            >
              ${parameters.map((p) => this._render_parameter(p, water))}
            </div>`
          : html`<div class="empty">${i18n._("parameters_none")}</div>`
      }
      ${
        this._editing
          ? html`<dialog @close=${() => (this._editing = "")}>
              <header>
                ${i18n._("measurement_history")}
                <button @click=${() => this.close()}>✕</button>
              </header>
              <reef-measurement-history
                .entity_id=${this._editing}
                .hass=${this._hass}
              ></reef-measurement-history>
            </dialog>`
          : nothing
      }
    </ha-card>`;
  }
}

if (!customElements.get("reef-parameters-card"))
  customElements.define("reef-parameters-card", ReefParametersCard);
