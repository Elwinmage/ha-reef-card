/** Zones of the water parameters: units, colours, gradient, statistics. */
import { describe, expect, it } from "vitest";

import {
  aquarium_water,
  convert_ranges,
  area_stops,
  gradient_stops,
  series_stats,
  zone_colors,
  zone_index,
} from "../src/utils/parameter_zones";

describe("convert_ranges", () => {
  it("converts concentrations and temperatures, and nothing else", () => {
    const r = [0, 0, 0.1, 0.25];
    expect(convert_ranges(r, "ppm", "ppb")).toEqual([0, 0, 100, 250]);
    expect(convert_ranges(r, "ppm", "\u03bcg/L")).toEqual([0, 0, 100, 250]);
    expect(convert_ranges([40, 50, 80, 120], "ppb", "ppm")).toEqual([
      0.04, 0.05, 0.08, 0.12,
    ]);
    expect(convert_ranges(r, "ppm", "mg/L")).toBe(r);
    expect(convert_ranges(r, "ppm", undefined)).toBe(r);
    expect(convert_ranges(r, "dKH", "meq/L")).toBe(r);
    expect(convert_ranges([0, 10, 20, 30], "°C", "°F")).toEqual([
      32, 50, 68, 86,
    ]);
    expect(convert_ranges([0, 0, 0, 0], "°C", "K")[0]).toBe(273.15);
  });
});

describe("aquarium_water", () => {
  const hass = {
    entities: {
      "sensor.none": { platform: "reeftank", device_id: "t" },
      "sensor.volume": { platform: "reeftank", device_id: "t" },
    },
    states: {
      "sensor.volume": {
        attributes: { water_type: "freshwater", device_ids: ["mon"] },
      },
    },
  };
  it("finds the tank a device is placed in", () => {
    expect(aquarium_water(hass, { devices: ["mon"] })).toBe("freshwater");
    expect(aquarium_water(hass, { devices: ["x"] })).toBeNull();
    expect(aquarium_water(hass, {})).toBeNull();
    expect(aquarium_water(undefined, { devices: ["mon"] })).toBeNull();
  });
});

describe("zones", () => {
  it("numbers the zones from the lowest", () => {
    const r = [1, 2, 3, 4];
    expect([0, 1.5, 2.5, 3.5, 5].map((v) => zone_index(v, r))).toEqual([
      0, 1, 2, 3, 4,
    ]);
    expect(zone_index(NaN, r)).toBeNull();
  });

  it("keeps the desired band plain, and skips the empty zones", () => {
    const colors = ["a", "b", "c", "d", "e"];
    const nh3 = gradient_stops([0, 0, 0.02, 0.05], colors);
    // 0 is on the edge of the band: plain, no low acceptable zone
    expect(nh3.find((s) => s.value === 0)!.color).toBe("c");
    expect(nh3.map((s) => s.color)).toEqual(["a", "c", "c", "d", "d", "e"]);
    expect(gradient_stops([1, 2, 3, 3], colors).map((s) => s.color)).toEqual([
      "a",
      "b",
      "b",
      "c",
      "c",
      "e",
    ]);
    // Bounds all equal still give a gradient with some height
    for (const v of [8, 0]) {
      const flat = gradient_stops([v, v, v, v], colors);
      expect(flat.at(-1)!.value).toBeGreaterThan(flat[0]!.value);
    }
  });

  it("only takes colours", () => {
    const [first, second] = zone_colors(["x:url(a)", "rgb(1, 2, 3)"], ["red"]);
    expect(first).toBe("red");
    expect(second).toBe("rgb(1, 2, 3)");
  });
});

describe("series_stats", () => {
  it("weighs a probe by time and a test for one", () => {
    const points = [
      { t: 0, v: 10 },
      { t: 90, v: 20 },
    ];
    expect(series_stats(points, true, 100)!.avg).toBe(11);
    expect(series_stats(points, false)!.avg).toBe(15);
    // No time elapsed: a plain mean
    expect(series_stats([{ t: 5, v: 3 }], true, 5)!.avg).toBe(3);
    expect(series_stats([], true)).toBeNull();
  });

  it("reads the extremes of the statistics", () => {
    const stats = series_stats(
      [
        { t: 0, v: 10, min: 9, max: 11 },
        { t: 1, v: 10, min: 7, max: 15 },
      ],
      true,
      2,
    )!;
    expect(stats).toMatchObject({ min: 7, min_at: 1, max: 15, max_at: 1 });
  });
});

describe("area_stops", () => {
  // Low bad, orange, green, orange, high bad: 0, 1, 1.5, 2, 3, 3.5, 4, 4.4
  const stops = gradient_stops([1, 2, 3, 4], ["r", "o", "g", "O", "R"]);

  it("gives each place the colour of the curve above it", () => {
    // Green, then up to the orange and back: the orange is only in between
    const area = area_stops([2.5, 2.5, 3.6, 2.5, 2.5], stops);
    expect(area.map((s) => s.color).join("")).toBe("ggOOgg");
    const offsets = area.map((s) => s.offset);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(offsets[0]).toBe(0);
    expect(offsets.at(-1)).toBe(1);
  });

  it("mixes the colours between two zones, and is plain beyond", () => {
    expect(area_stops([3.25, 9], stops)[0]!.color).toBe(
      "color-mix(in srgb, O 50.0%, g)",
    );
    expect(area_stops([-5, 9], stops).at(0)!.color).toBe("r");
    expect(area_stops([-5, 9], stops).at(-1)!.color).toBe("R");
    expect(area_stops([2.5, 2.6, 2.4], stops)).toEqual([
      { offset: 0, color: "g" },
      { offset: 1, color: "g" },
    ]);
  });
});
