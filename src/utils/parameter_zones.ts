/**
 * @file Zones of the water parameters: usual bands per water, units, colours
 * @module utils.parameter_zones
 *
 * Shared by the parameters card and the Seneye view. The four bounds are
 * `[acceptable low, desired low, desired high, acceptable high]`; they cut a
 * scale into five zones, each with its colour:
 *
 *   danger low | acceptable low | desired | acceptable high | danger high
 */

import { from_celsius, FAHRENHEIT, KELVIN } from "./temperature";

/** Waters with bands of their own. */
export const WATERS = ["marine", "freshwater"] as const;
export type Water = (typeof WATERS)[number];

/**
 * Usual bands of a planted / community freshwater tank, in the unit of the
 * parameter. A parameter left out has no usual band in freshwater (Ca, Mg,
 * salinity...): it is shown without zones until bounds are configured.
 */
export const FRESHWATER_RANGES: Record<string, number[]> = {
  temperature: [22, 23, 28, 30],
  ph: [6, 6.5, 7.8, 8.2],
  kh: [1, 3, 10, 15],
  no2: [0, 0, 0.1, 0.3],
  no3: [0, 5, 25, 50],
  po4: [0, 0.1, 1, 2],
  o2: [5, 6, 10, 12],
};

/** Parameters whose reef band holds in any water (toxicity). */
export const ANY_WATER: ReadonlySet<string> = new Set(["nh3", "nh4"]);

/** The water of a configuration value, null when it names none. */
export function parse_water(value: unknown): Water | null {
  return (WATERS as readonly unknown[]).includes(value)
    ? (value as Water)
    : null;
}

/**
 * Water of an aquarium backed by reeftank, from its volume sensor.
 *
 * @param hass: the hass object
 * @param where.aquarium: the id of the aquarium, or
 * @param where.devices: devices one of which is placed in it
 * @return its water, null when unknown (or brackish: no band of its own)
 */
export function aquarium_water(
  hass: any,
  where: { aquarium?: string; devices?: string[] },
): Water | null {
  const entries = Object.entries<any>(hass?.entities ?? {}).filter(
    ([, entry]) => entry?.platform === "reeftank",
  );
  const attributes = (id: string) => hass.states?.[id]?.attributes ?? {};
  // The volume sensor does not carry the aquarium id, but it belongs to the
  // same device as the chemistry sensors, which do.
  const tank = where.aquarium
    ? entries.find(([id]) => attributes(id).aquarium === where.aquarium)?.[1]
        ?.device_id
    : undefined;
  for (const [id, entry] of entries) {
    const { water_type, device_ids } = attributes(id);
    if (!water_type) continue;
    const here = where.aquarium
      ? tank !== undefined && entry.device_id === tank
      : Array.isArray(device_ids) &&
        (where.devices ?? []).some((device) => device_ids.includes(device));
    if (here) return parse_water(water_type);
  }
  return null;
}

/**
 * Usual bounds of a parameter in a water.
 * @param marine: the reef bands (built-in, completed by the catalog)
 */
export function water_ranges(
  parameter: string,
  water: Water,
  marine: Record<string, number[]>,
): number[] | null {
  if (water === "marine" || ANY_WATER.has(parameter))
    return marine[parameter] ?? null;
  return FRESHWATER_RANGES[parameter] ?? null;
}

/** Parts per million in a concentration unit; 1 mg/L is taken as 1 ppm. */
const PPM: Record<string, number> = {
  ppm: 1,
  "mg/l": 1,
  ppb: 0.001,
  "µg/l": 0.001,
};

/** One spelling per unit: the micro sign has two code points. */
function unit_key(unit: string): string {
  return unit
    .trim()
    .toLowerCase()
    .replace(/\u03bc/g, "\u00b5");
}

/**
 * Bounds of a reference table in the unit an entity reads in: a Seneye gives
 * its NH4 in ppb or ppm, its temperature in °C or °F. Unknown pairs of units
 * leave the bounds as they are.
 */
export function convert_ranges(
  ranges: number[],
  from: string | undefined,
  to: string | undefined,
): number[] {
  if (!from || !to || from === to) return ranges;
  if (from === "°C" && (to === FAHRENHEIT || to === KELVIN))
    return ranges.map((v) => from_celsius(v, to));
  const a = PPM[unit_key(from)];
  const b = PPM[unit_key(to)];
  if (!a || !b || a === b) return ranges;
  // Rounded: 0.1 ppm is 100 ppb, not 100.00000000000001
  return ranges.map((v) => Number(((v * a) / b).toPrecision(12)));
}

/** Whether four bounds are in order; otherwise they describe no zones. */
export function ascending(ranges: number[]): boolean {
  return ranges.every((v, i) => i === 0 || v >= (ranges[i - 1] as number));
}

// ── Colours ───────────────────────────────────────────────────────────────

/** Theme colours of the five zones. */
export const ZONE_COLORS: readonly string[] = [
  "var(--error-color,#db4a4a)",
  "var(--warning-color,#e39200)",
  "var(--success-color,#2fa36b)",
  "var(--warning-color,#e39200)",
  "var(--error-color,#db4a4a)",
];

/** The same as plain colours, for the colour inputs of the editors. */
export const ZONE_HEX: readonly string[] = [
  "#db4a4a",
  "#e39200",
  "#2fa36b",
  "#e39200",
  "#db4a4a",
];

/** A CSS colour: a hash, a name, a function or a variable; nothing else. */
const COLOR = /^[#\w][\w\s#(),.%/-]*$/;

/**
 * Colours of the five zones: for each one, the first list naming it wins,
 * then the theme. A list may leave a zone out (null or "").
 */
export function zone_colors(...lists: unknown[]): string[] {
  return ZONE_COLORS.map((fallback, i) => {
    for (const list of lists) {
      const color = Array.isArray(list) ? list[i] : undefined;
      if (typeof color === "string" && COLOR.test(color)) return color;
    }
    return fallback;
  });
}

/** Zone of a value, 0 (danger low) to 4 (danger high); null without zones. */
export function zone_index(
  value: number,
  ranges: number[] | null,
): number | null {
  if (!ranges || !Number.isFinite(value)) return null;
  const [a_low, d_low, d_high, a_high] = ranges as [
    number,
    number,
    number,
    number,
  ];
  if (value < a_low) return 0;
  if (value > a_high) return 4;
  if (value < d_low) return 1;
  if (value > d_high) return 3;
  return 2;
}

/**
 * Stops of a gradient colouring a curve by its values, lowest first.
 *
 * The desired zone keeps its plain colour up to its bounds, then the colour
 * drifts to the next zone's on the outer side only: a value inside a zone
 * never looks worse than it is (an NH3 of 0, on the edge of its band, is
 * plain green).
 */
export function gradient_stops(
  ranges: number[],
  colors: string[],
): Array<{ value: number; color: string }> {
  const [a_low, d_low, d_high, a_high] = ranges as [
    number,
    number,
    number,
    number,
  ];
  // How far past the acceptable range the danger colour is reached
  const edge = (a_high - a_low) * 0.1 || Math.abs(a_high) * 0.1 || 0.1;
  const stops = [
    [a_low - edge, 0],
    ...(d_low > a_low
      ? [
          [a_low, 1],
          [(a_low + d_low) / 2, 1],
        ]
      : []),
    [d_low, 2],
    [d_high, 2],
    ...(a_high > d_high
      ? [
          [(d_high + a_high) / 2, 3],
          [a_high, 3],
        ]
      : []),
    [a_high + edge, 4],
  ] as Array<[number, number]>;
  return stops.map(([value, zone]) => ({
    value,
    color: colors[zone] as string,
  }));
}

/** Colour of a gradient at a value, plain beyond its ends. */
function color_at(
  value: number,
  stops: Array<{ value: number; color: string }>,
): string {
  const next = stops.findIndex((stop) => stop.value >= value);
  const to = stops[next === -1 ? stops.length - 1 : next] as {
    value: number;
    color: string;
  };
  const from = stops[next - 1];
  if (!from || from.color === to.color || to.value === value) return to.color;
  const share = ((value - from.value) / (to.value - from.value)) * 100;
  return `color-mix(in srgb, ${to.color} ${share.toFixed(1)}%, ${from.color})`;
}

/**
 * Stops of the gradient of what is under a curve, from left to right: at each
 * place, the colour the curve has right above.
 * @param values: the samples, evenly spread
 * @param stops: the gradient of the curve, from gradient_stops()
 * @return the stops; `offset` goes from 0 to 1 over the width
 */
export function area_stops(
  values: number[],
  stops: Array<{ value: number; color: string }>,
): Array<{ offset: number; color: string }> {
  const all: Array<{ offset: number; color: string }> = [];
  values.forEach((value, i) => {
    const at = (share: number) => (i + share) / (values.length - 1);
    all.push({ offset: at(0), color: color_at(value, stops) });
    const next = values[i + 1];
    if (next === undefined) return;
    // The colours crossed on the way to the next sample
    const crossed = stops.filter(
      (stop) => (stop.value - value) * (stop.value - next) < 0,
    );
    if (next < value) crossed.reverse();
    for (const stop of crossed) {
      all.push({
        offset: at((stop.value - value) / (next - value)),
        color: stop.color,
      });
    }
  });
  // Within a run of one colour, only its ends matter
  return all.filter(
    ({ color }, i) =>
      color !== all[i - 1]?.color || color !== all[i + 1]?.color,
  );
}

// ── Statistics ────────────────────────────────────────────────────────────

/** A sample; `min` and `max` when it sums up a period (recorder statistics). */
export interface Sample {
  t: number;
  v: number;
  min?: number;
  max?: number;
}

export interface SeriesStats {
  min: number;
  min_at: number;
  avg: number;
  max: number;
  max_at: number;
}

/**
 * Lowest, mean and highest value of a series.
 *
 * @param samples: the series, oldest first
 * @param held: a probe keeps its value until the next sample, so the mean is
 *   weighted by time; water tests are single readings, each counting for one
 * @param now: until when the last value held
 * @return null with no sample
 */
export function series_stats(
  samples: Sample[],
  held: boolean,
  now = Date.now(),
): SeriesStats | null {
  const list = samples.filter((s) => Number.isFinite(s?.v));
  if (!list.length) return null;
  const low = (s: Sample) => s.min ?? s.v;
  const high = (s: Sample) => s.max ?? s.v;
  let lowest = list[0] as Sample;
  let highest = lowest;
  let sum = 0;
  let weight = 0;
  list.forEach((s, i) => {
    if (low(s) < low(lowest)) lowest = s;
    if (high(s) > high(highest)) highest = s;
    const w = held ? Math.max(0, (list[i + 1]?.t ?? now) - s.t) : 1;
    sum += s.v * w;
    weight += w;
  });
  return {
    min: low(lowest),
    min_at: lowest.t,
    avg:
      weight > 0
        ? sum / weight
        : list.reduce((acc, s) => acc + s.v, 0) / list.length,
    max: high(highest),
    max_at: highest.t,
  };
}
