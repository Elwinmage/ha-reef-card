/**
 * Seneye monitors (krisrice1990-alt/seneye, domain `seneye`): entity
 * resolution and the state of each reading, kept apart from the view so
 * that they are testable alone.
 *
 * The integration gives its entities no translation key and no reef_role:
 * they are found by the object id Home Assistant derives from their English
 * name ("Ammonia (NH3)" -> `sensor.<device>_ammonia_nh3`), then, for a
 * renamed entity, by what the state itself says (device class, unit, name).
 * `scripts/check_third_party.py` checks the keys and names below against the
 * integration at each commit and every week.
 */

import type { HassConfig } from "../types/index";
import {
  ANY_WATER,
  ascending,
  convert_ranges,
  water_ranges,
  type Water,
} from "./parameter_zones";
import { device_entity_ids } from "./vson_feeder";

/**
 * The entities the view reads: key of the integration (the end of their
 * unique id) -> English name (their object id derives from it).
 */
// check-third-party: uses temperature, ph, nh3, nh4, o2, light, lux, par, kelvin
// check-third-party: uses status, slide_days_left, slide_expires, last_reading
// check-third-party: uses disconnected, out_of_water, wrong_slide, stale_readings
// check-third-party: uses slide_expired, maintenance_active
// check-third-party: uses light_red, light_green, light_blue
// check-third-party: uses lux_light_red, lux_light_green, lux_light_blue
// check-third-party: names-begin
export const SENEYE_ENTITIES = {
  temperature: "Temperature",
  ph: "pH",
  nh3: "Ammonia (NH3)",
  nh4: "Ammonium (NH4)",
  o2: "Oxygen (O2)",
  light: "Light",
  lux: "Lux",
  par: "PAR",
  kelvin: "Kelvin",
  status: "Status",
  slide_days_left: "Slide days left",
  slide_expires: "Slide expires",
  last_reading: "Last reading",
  disconnected: "Disconnected",
  out_of_water: "Out of water",
  wrong_slide: "Wrong slide",
  stale_readings: "Stale readings",
  slide_expired: "Slide expired",
  maintenance_active: "Maintenance active",
  // Found apart, by resolve_spectrum(): their name follows their source
  light_red: "Light red",
  light_green: "Light green",
  light_blue: "Light blue",
  lux_light_red: "Lux light red",
  lux_light_green: "Lux light green",
  lux_light_blue: "Lux light blue",
} as const;
// check-third-party: names-end

export type SeneyeKey = keyof typeof SENEYE_ENTITIES;
export type SeneyeEntities = Partial<Record<SeneyeKey, string>>;

/**
 * What the view shows, in its default order: the first FACE_SLOTS are drawn on
 * the monitor (as printed on it), the others beside it.
 */
export const READINGS = [
  "temperature",
  "nh3",
  "ph",
  "slide",
  "nh4",
  "o2",
  "par",
  "lux",
  "kelvin",
  "light",
] as const;
export type Reading = (typeof READINGS)[number];
/** Places on the face of the monitor. */
export const FACE_SLOTS = 4;
/** Printed on every monitor: shown, greyed, even without their entity. */
export const PRINTED: readonly Reading[] = READINGS.slice(0, FACE_SLOTS);
/** Readings of the light: they follow the day, out of band is no alert. */
export const LIGHT_READINGS: readonly Reading[] = [
  "par",
  "lux",
  "kelvin",
  "light",
];

/**
 * Readings to show, in order.
 * @param configured: the `readings` option; what it leaves out is hidden
 */
export function shown_readings(configured: unknown): Reading[] {
  if (!Array.isArray(configured)) return [...READINGS];
  return [...new Set(configured)].filter((key) => READINGS.includes(key));
}

/** A value short enough for the middle of a gauge. */
export function short_value(key: Reading, value: number, unit = ""): string {
  if (LIGHT_READINGS.includes(key)) {
    return Math.abs(value) >= 999.5
      ? `${(value / 1000).toFixed(1)}k`
      : value.toFixed(0);
  }
  if (key === "nh3" || key === "nh4") {
    if (unit === "ppb") return value.toFixed(value < 9.95 ? 1 : 0);
    return value < 1 ? value.toFixed(3).replace(/^0/, "") : value.toFixed(2);
  }
  return value.toFixed(1);
}

/** Binary sensors (the others are sensors). */
const BINARY: SeneyeKey[] = [
  "disconnected",
  "out_of_water",
  "wrong_slide",
  "stale_readings",
  "slide_expired",
  "maintenance_active",
];

/** Catalog parameter of a reading, for its reference band. */
export const SENEYE_PARAMETERS: Partial<Record<SeneyeKey, string>> = {
  temperature: "temperature",
  ph: "ph",
  nh3: "nh3",
  nh4: "nh4",
  o2: "o2",
};

/**
 * Object id suffix Home Assistant derives from an entity name.
 * @param name: the English name
 * @return "_" and the slug ("Ammonia (NH3)" -> "_ammonia_nh3")
 */
export function name_suffix(name: string): string {
  return (
    "_" +
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
  );
}

/** Channels of the light spectrum, in the order they are drawn. */
export const SPECTRUM_CHANNELS = ["red", "green", "blue"] as const;
export type SpectrumChannel = (typeof SPECTRUM_CHANNELS)[number];
/** Source of a spectrum: a widget of seneye.me, or not told. */
export type SpectrumSource = "par" | "lux" | "light";

const SPECTRUM_ID = /_light_(red|green|blue)(?:_\d+)?$/;
const SPECTRUM_NAME = /\blight (red|green|blue)$/i;

/** Channel of the light spectrum an entity gives, null for any other. */
function spectrum_channel(
  hass: HassConfig,
  entity_id: string,
): SpectrumChannel | null {
  if (!entity_id.startsWith("sensor.")) return null;
  const name = String(
    hass.states?.[entity_id]?.attributes?.friendly_name ?? "",
  );
  const match = SPECTRUM_ID.exec(entity_id) ?? SPECTRUM_NAME.exec(name);
  return match ? (match[1].toLowerCase() as SpectrumChannel) : null;
}

export interface SeneyeSpectrum {
  source: SpectrumSource;
  /** Entity of each channel that has a value, with this value (%). */
  channels: Partial<
    Record<SpectrumChannel, { entity_id: string; value: number }>
  >;
  /** When Seneye measured it (ISO date), if told. */
  measured_at?: string;
}

/**
 * Entities of the light spectrum of a Seneye: "Light red", "PAR light red" or
 * "Lux light red", the integration naming them after the widget of seneye.me
 * their value comes from, and changing it with the source.
 * @param hass: the hass object
 * @param device_ids: the hass devices behind the card device
 */
export function spectrum_entities(
  hass: HassConfig | undefined,
  device_ids: string[],
): string[] {
  if (!hass) return [];
  return device_entity_ids(hass, device_ids).filter((entity_id) =>
    spectrum_channel(hass, entity_id),
  );
}

/**
 * The spectra a Seneye has now (PAR, Lux or both): the percentages of red,
 * green and blue it reports, nothing more is measured. A channel without a
 * current value is left out, and so is a spectrum without any.
 * @param hass: the hass object
 * @param entity_ids: the entities found by spectrum_entities()
 */
export function read_spectra(
  hass: HassConfig | undefined,
  entity_ids: string[],
): SeneyeSpectrum[] {
  const found: Partial<Record<SpectrumSource, SeneyeSpectrum>> = {};
  for (const entity_id of entity_ids) {
    const channel = spectrum_channel(hass as HassConfig, entity_id);
    const value = number_state(hass, entity_id);
    const attributes = hass?.states?.[entity_id]?.attributes ?? {};
    if (!channel || value === null || attributes.stale === true) continue;
    const widget = attributes.widget;
    const source: SpectrumSource =
      widget === "par" || widget === "lux" ? widget : "light";
    const spectrum = (found[source] ??= { source, channels: {} });
    spectrum.channels[channel] ??= { entity_id, value };
    if (attributes.measured_at) {
      spectrum.measured_at ??= String(attributes.measured_at);
    }
  }
  return (["par", "lux", "light"] as const).flatMap(
    (source) => found[source] ?? [],
  );
}

/**
 * Entity of a light spectrum the integration still provides but has no recent
 * value for: seneye.me unreachable, old reading, monitor disconnected. A
 * restored state is what Home Assistant keeps of an entity the integration no
 * longer provides (its "Light spectrum" option switched off).
 * @param hass: the hass object
 * @param entity_ids: the entities found by spectrum_entities()
 */
export function lapsed_spectrum(
  hass: HassConfig | undefined,
  entity_ids: string[],
): string | undefined {
  return entity_ids.find((entity_id) => {
    const state = hass?.states?.[entity_id];
    return !!state && state.attributes?.restored !== true;
  });
}

/** Looks of the light spectrum: three bars, or a curve through the values. */
export const SPECTRUM_STYLES = ["bars", "curve"] as const;
export type SpectrumStyle = (typeof SPECTRUM_STYLES)[number];

/** Where the curve starts and ends, and the nominal wavelength each channel
 * is drawn at (nm): conventions, Seneye gives no wavelength. */
export const SPECTRUM_NM = {
  from: 400,
  blue: 465,
  green: 545,
  red: 620,
  to: 700,
} as const;

/**
 * SVG path of a smooth curve through points. Monotone between two of them
 * (Fritsch-Carlson): it shows no peak that is not one of the points.
 * @param points: [x, y], by increasing x, two at least; the curve is flat at
 *                the first and the last
 */
export function smooth_path(points: [number, number][]): string {
  const slopes = points
    .slice(1)
    .map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? 0;
    const after = slopes[i] ?? 0;
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });
  const n = (value: number) => value.toFixed(1);
  return points.reduce((path, [x, y], i) => {
    if (i === 0) return `M${n(x)} ${n(y)}`;
    const [x0, y0] = points[i - 1];
    const third = (x - x0) / 3;
    return `${path} C${n(x0 + third)} ${n(y0 + tangents[i - 1] * third)} ${n(x - third)} ${n(y - tangents[i] * third)} ${n(x)} ${n(y)}`;
  }, "");
}

/** Tokens a renamed reading may still carry in its friendly name. */
const TOKENS: Partial<Record<SeneyeKey, RegExp>> = {
  nh3: /\bnh3\b/i,
  nh4: /\bnh4\b/i,
  o2: /\bo2\b/i,
  par: /\bpar\b/i,
  lux: /\blux\b/i,
  kelvin: /\bkelvin\b/i,
};

/**
 * Entities of a Seneye, by key.
 * @param hass: the hass object
 * @param device_ids: the hass devices behind the card device
 * @return the entity id found for each key
 */
export function resolve_seneye_entities(
  hass: HassConfig | undefined,
  device_ids: string[],
): SeneyeEntities {
  const found: SeneyeEntities = {};
  if (!hass) return found;
  // "PAR light red" is not the PAR
  const ids = device_entity_ids(hass, device_ids).filter(
    (entity_id) => !spectrum_channel(hass, entity_id),
  );
  const keys = Object.keys(SENEYE_ENTITIES) as SeneyeKey[];
  // Longest suffixes first: "_slide_expired" must not take "_expired" ones
  const by_suffix = keys
    .map((key) => ({ key, suffix: name_suffix(SENEYE_ENTITIES[key]) }))
    .sort((a, b) => b.suffix.length - a.suffix.length);
  const left: string[] = [];
  for (const entity_id of ids) {
    const domain = entity_id.split(".")[0];
    const match = by_suffix.find(
      ({ key, suffix }) =>
        entity_id.endsWith(suffix) &&
        (domain === "binary_sensor") === BINARY.includes(key) &&
        !found[key],
    );
    if (match) found[match.key] = entity_id;
    else left.push(entity_id);
  }
  // Renamed entities: what the state says of itself
  for (const entity_id of left) {
    if (!entity_id.startsWith("sensor.")) continue;
    const attributes = hass.states?.[entity_id]?.attributes ?? {};
    const name = String(attributes.friendly_name ?? "");
    let key: SeneyeKey | undefined;
    if (attributes.device_class === "temperature") key = "temperature";
    else if (attributes.device_class === "ph") key = "ph";
    else
      key = (Object.keys(TOKENS) as SeneyeKey[]).find(
        (k) => TOKENS[k]?.test(name) ?? false,
      );
    if (key && !found[key]) found[key] = entity_id;
  }
  return found;
}

/** "off": no value; "none": a value nothing judges. */
export type Level = "ok" | "warn" | "bad" | "off" | "none";

/**
 * Level of a value against its zones [min, low, high, max]: inside low-high
 * is ok, inside min-max a warning, outside bad.
 * @param value: the reading
 * @param zones: the zones, or null when there are none
 * @param status: the `status` attribute Seneye sends (0: fine), used
 *                without zones
 * @return the level, "off" without a value
 */
export function level_of(
  value: number | null,
  zones: number[] | null,
  status?: unknown,
): Level {
  if (value === null || !Number.isFinite(value)) return "off";
  if (zones && zones.length === 4) {
    const [min, low, high, max] = zones;
    if (value >= low && value <= high) return "ok";
    if (value >= min && value <= max) return "warn";
    return "bad";
  }
  const code = Number(status);
  if (status === undefined || status === null || !Number.isFinite(code))
    return "ok";
  return code === 0 ? "ok" : "bad";
}

/** Readings whose bands can be set, in the order of the editor. */
export const RANGED_READINGS = [
  "temperature",
  "ph",
  "nh3",
  "nh4",
  "o2",
  "par",
  "lux",
] as const;

/**
 * Zones a reading is judged by.
 * @param key: the reading
 * @param ranges: the reference zones (reef) by catalog parameter
 * @param water: the water of the monitor, null when unknown: only the bands
 *               that hold in any water are then used
 * @param user: zones set in the card configuration, by reading, in the unit
 *              of the entity
 * @param unit: unit of the parameter in the reference tables, and
 * @param entity_unit: unit the entity reads in (NH4 comes in ppb or ppm)
 * @return the zones in the unit of the entity, or null when the reading has
 *         none for this water
 */
export function zones_of(
  key: SeneyeKey,
  ranges: Record<string, number[]>,
  water: Water | null,
  user?: Record<string, unknown>,
  unit?: string,
  entity_unit?: string,
): number[] | null {
  const own = user?.[key];
  if (
    Array.isArray(own) &&
    own.length === 4 &&
    own.every((v) => typeof v === "number" && Number.isFinite(v)) &&
    ascending(own)
  )
    return own as number[];
  const parameter = SENEYE_PARAMETERS[key];
  if (!parameter || (!water && !ANY_WATER.has(parameter))) return null;
  const zones = water_ranges(parameter, water ?? "marine", ranges);
  return zones && convert_ranges(zones, unit, entity_unit);
}

/**
 * Where a value sits on its scale, for a gauge.
 * @param value: the reading
 * @param zones: [min, low, high, max]
 * @return 0 (min) to 1 (max), clamped; 0.5 without zones
 */
export function gauge_position(
  value: number | null,
  zones: number[] | null,
): number {
  if (value === null || !zones) return 0.5;
  const [min, , , max] = zones;
  if (!(max > min)) return 0.5;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

/**
 * The trend Seneye sends with a reading.
 * @param attribute: the `trend` attribute
 * @return 1 rising, -1 falling, 0 steady, null when unknown
 */
export function trend_of(attribute: unknown): -1 | 0 | 1 | null {
  const value = Number(attribute);
  if (attribute === undefined || attribute === null || !Number.isFinite(value))
    return null;
  return value > 0 ? 1 : value < 0 ? -1 : 0;
}

/** Days of slide life left under which its ring turns orange. */
export const SLIDE_WARN_DAYS = 7;
/** Life of a new slide (days), the full ring. */
export const SLIDE_LIFE_DAYS = 30;

/**
 * Level of the slide.
 * @param days: days left, null when unknown
 * @param expired: the slide expired sensor is on
 * @param wrong: the wrong slide sensor is on
 * @return the level
 */
export function slide_level(
  days: number | null,
  expired: boolean,
  wrong: boolean,
): Level {
  if (expired || wrong) return "bad";
  if (days === null) return "off";
  if (days <= 0) return "bad";
  return days <= SLIDE_WARN_DAYS ? "warn" : "ok";
}

/** Numeric state of an entity, null when it has none. */
export function number_state(
  hass: HassConfig | undefined,
  entity_id: string | undefined,
): number | null {
  if (!hass || !entity_id) return null;
  const state = hass.states?.[entity_id]?.state;
  if (state === undefined || state === "unavailable" || state === "unknown")
    return null;
  const value = Number(state);
  return Number.isFinite(value) ? value : null;
}
