/**
 * Water parameters followed by chemistry: the chemistries found or
 * configured, the entities compatible with each, their zones and charts, and
 * recording a test from the card.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/base/index";
import {
  config_water,
  DEFAULT_RANGES,
  ReefParametersCard,
  aquarium_name,
  aquariums,
  auto_follow,
  compatible_entities,
  apply_order,
  gauge_scale,
  normalise,
  normalise_override,
  parameter_ranges,
  resolve_parameters,
  scale_pct,
  trend,
} from "../src/base/reef_parameters";

const original_ro = (globalThis as any).ResizeObserver;
beforeEach(() => {
  (globalThis as any).ResizeObserver = class {
    observe = vi.fn();
    disconnect = vi.fn();
  };
});
afterEach(() => {
  (globalThis as any).ResizeObserver = original_ro;
});

// A reeftank chemistry sensor (KH), a ReefDose head regulating Ca, and two
// bare probes (a temperature one, an iron one).
const KH = "sensor.reefer_425_kh";
const CA = "sensor.doser_head_2_last_test_result";
const TEMP = "sensor.tank_temp";
const FE = "sensor.iron_test";

function makeHass(): any {
  const now = new Date().toISOString();
  return {
    language: "en",
    states: {
      [KH]: {
        state: "8.2",
        attributes: {
          unit_of_measurement: "dKH",
          reef_parameter: "kh",
          aquarium: "a1b2",
          measurements: [{ at: now, parameter: "kh", value: 8.2 }],
        },
      },
      [CA]: {
        state: "430",
        attributes: {
          unit_of_measurement: "ppm",
          measurements: [{ at: now, parameter: "ca", value: 430 }],
        },
      },
      [TEMP]: {
        state: "25.4",
        attributes: { unit_of_measurement: "°C", device_class: "temperature" },
      },
      [FE]: {
        state: "5",
        attributes: { unit_of_measurement: "ppb", ranges: [0, 1, 2, 3] },
      },
    },
    entities: {
      [KH]: { platform: "reeftank" },
      [CA]: {
        platform: "redsea",
        translation_key: "regulation_last_measurement",
      },
      [TEMP]: { platform: "template" },
      [FE]: { platform: "template" },
      "sensor.other": { platform: "redsea", translation_key: "x" },
    },
    callWS: vi.fn().mockResolvedValue({}),
  };
}

describe("auto_follow", () => {
  it("binds each backed chemistry to its canonical source", () => {
    expect(auto_follow(makeHass())).toEqual([
      { chemistry: "ca", source: CA },
      { chemistry: "kh", source: KH },
    ]);
    expect(auto_follow(null)).toEqual([]);
  });

  it("prefers the reeftank sensor over a head on the same chemistry", () => {
    const hass = makeHass();
    // A redsea head also regulating KH must not add a second KH entry
    hass.states["sensor.kh_head"] = {
      state: "8.0",
      attributes: { measurements: [{ at: "x", parameter: "kh", value: 8 }] },
    };
    hass.entities["sensor.kh_head"] = {
      platform: "redsea",
      translation_key: "regulation_last_measurement",
    };
    expect(auto_follow(hass)).toEqual([
      { chemistry: "ca", source: CA },
      { chemistry: "kh", source: KH },
    ]);
  });

  it("skips a head that has not been tested yet", () => {
    const hass = makeHass();
    hass.states[CA].attributes.measurements = [];
    expect(auto_follow(hass)).toEqual([{ chemistry: "kh", source: KH }]);
  });
});

// A second tank: magnesium is filed against it, the ReefDose head is not in
// it, and both aquariums have a device of their own to be named by.
const MG = "sensor.nano_mg";

function makeTwoTanks(): any {
  const hass = makeHass();
  hass.devices = {
    dev_a1b2: { name: "Reefer 425" },
    dev_c3d4: { name: "Nano", name_by_user: "Bouturage" },
    dev_head: { name: "ReefDose 4" },
  };
  hass.entities[KH].device_id = "dev_a1b2";
  hass.entities[CA].device_id = "dev_head";
  // The ReefDose head is placed in the first tank
  hass.states[KH].attributes.device_ids = ["dev_head"];
  hass.states[MG] = {
    state: "1320",
    attributes: {
      unit_of_measurement: "ppm",
      reef_parameter: "mg",
      aquarium: "c3d4",
      device_ids: [],
      measurements: [],
    },
  };
  hass.entities[MG] = { platform: "reeftank", device_id: "dev_c3d4" };
  return hass;
}

describe("aquariums", () => {
  it("lists them by name, keyed by the id the sensors carry", () => {
    expect(aquariums(makeTwoTanks())).toEqual([
      { id: "c3d4", name: "Bouturage" },
      { id: "a1b2", name: "Reefer 425" },
    ]);
    expect(aquariums(null)).toEqual([]);
  });

  it("falls back to the id when the tank has no device to name it", () => {
    // makeHass has no device registry at all
    expect(aquariums(makeHass())).toEqual([{ id: "a1b2", name: "a1b2" }]);
    expect(aquarium_name(makeTwoTanks(), "a1b2")).toBe("Reefer 425");
    expect(aquarium_name(makeTwoTanks(), "nope")).toBe("nope");
  });
});

describe("auto_follow of one aquarium", () => {
  it("keeps its own sensors and the heads placed in it", () => {
    const hass = makeTwoTanks();
    expect(auto_follow(hass, "a1b2")).toEqual([
      { chemistry: "ca", source: CA },
      { chemistry: "kh", source: KH },
    ]);
    // The other tank: its magnesium, and not a head it does not hold
    expect(auto_follow(hass, "c3d4")).toEqual([
      { chemistry: "mg", source: MG },
    ]);
    // A tank nothing is filed against follows nothing
    expect(auto_follow(hass, "gone")).toEqual([]);
  });
});

describe("normalise_override", () => {
  it("reads an entry that only changes part of a chemistry", () => {
    expect(normalise_override({ chemistry: "kh" })).toEqual({
      chemistry: "kh",
    });
    expect(
      normalise_override({ parameter: "fe", entity: FE, name: "Iron" }),
    ).toEqual({ chemistry: "fe", source: FE, name: "Iron" });
    expect(normalise_override({ chemistry: "kh", hide: true })).toEqual({
      chemistry: "kh",
      hide: true,
    });
    expect(
      normalise_override({ chemistry: "kh", ranges: [1, 2, 3, 4] }),
    ).toEqual({ chemistry: "kh", ranges: [1, 2, 3, 4] });
    expect(normalise_override(null)).toBeNull();
    expect(normalise_override({ source: KH })).toBeNull();
  });
});

describe("resolve_parameters", () => {
  it("replaces the defaults when no aquarium is followed", () => {
    const hass = makeTwoTanks();
    expect(
      resolve_parameters(hass, {
        parameters: [{ chemistry: "kh", source: KH }],
      }),
    ).toEqual([{ chemistry: "kh", source: KH }]);
    expect(resolve_parameters(hass, {})).toEqual(auto_follow(hass));
  });

  it("merges the overrides over the aquarium's own chemistries", () => {
    const hass = makeTwoTanks();
    expect(
      resolve_parameters(hass, {
        aquarium: "a1b2",
        parameters: [
          // A source of one's own on a chemistry the tank already backs
          { chemistry: "kh", source: TEMP, name: "Alcalinité" },
          // A chemistry the tank does not back, added by hand
          { chemistry: "temperature", source: TEMP },
          // And one dropped
          { chemistry: "ca", hide: true },
        ],
      }),
    ).toEqual([
      { chemistry: "kh", source: TEMP, name: "Alcalinité" },
      { chemistry: "temperature", source: TEMP },
    ]);
  });

  it("keeps the tank's source when the override only changes the zones", () => {
    expect(
      resolve_parameters(makeTwoTanks(), {
        aquarium: "a1b2",
        parameters: [{ chemistry: "kh", ranges: [1, 2, 3, 4] }],
      }),
    ).toContainEqual({ chemistry: "kh", source: KH, ranges: [1, 2, 3, 4] });
  });

  it("drops an override with nothing to read from", () => {
    expect(
      resolve_parameters(makeTwoTanks(), {
        aquarium: "a1b2",
        // po4 is backed by neither the tank nor the override
        parameters: [{ chemistry: "po4" }, null as any, { source: KH } as any],
      }),
    ).toEqual(auto_follow(makeTwoTanks(), "a1b2"));
  });
});

describe("compatible_entities", () => {
  it("offers the exact source, then probes by device_class or unit", () => {
    const hass = makeHass();
    expect(compatible_entities(hass, "kh")).toEqual([KH]);
    expect(compatible_entities(hass, "ca")).toEqual([CA]);
    // Temperature is matched by its device_class
    expect(compatible_entities(hass, "temperature")).toEqual([TEMP]);
    // Iron is matched by its unit (ppb)
    expect(compatible_entities(hass, "fe")).toEqual([FE]);
    // A chemistry nothing matches
    expect(compatible_entities(hass, "mg")).toEqual([]);
    expect(compatible_entities(null, "kh")).toEqual([]);
  });

  it("offers first the probes that name the chemistry (issue #136)", () => {
    const probe = (unit: string, name: string, state = "0.01") => ({
      state,
      attributes: { unit_of_measurement: unit, friendly_name: name },
    });
    const hass: any = {
      entities: {
        "sensor.aaa_co2": { platform: "nodered" },
        "sensor.seneye_nh3": { platform: "nodered" },
        "sensor.seneye_nh4": { platform: "nodered" },
        "sensor.fish_tank_oxygen": { platform: "nodered" },
        "sensor.nh3_last_test": { platform: "nodered" },
      },
      states: {
        "sensor.aaa_co2": probe("ppm", "Room CO2", "540"),
        "sensor.seneye_nh3": probe("ppm", "Seneye Ammonia NH3"),
        "sensor.seneye_nh4": probe("ppm", "Seneye Ammonium NH4"),
        // Named in its friendly name only, in another unit
        "sensor.fish_tank_oxygen": probe("ppm", "Seneye O2", "7.9"),
        // Names NH3 but is not a reading
        "sensor.nh3_last_test": probe("", "NH3 last test", "2026-12-20"),
      },
    };
    expect(compatible_entities(hass, "nh3")[0]).toBe("sensor.seneye_nh3");
    expect(compatible_entities(hass, "nh4")[0]).toBe("sensor.seneye_nh4");
    expect(compatible_entities(hass, "o2")).toEqual([
      "sensor.fish_tank_oxygen",
    ]);
    // o2 is not read inside co2
    expect(compatible_entities(hass, "o2")).not.toContain("sensor.aaa_co2");
    expect(compatible_entities(hass, "nh3")).not.toContain(
      "sensor.nh3_last_test",
    );
  });
});

describe("normalise", () => {
  it("reads both the new and the legacy shapes", () => {
    expect(normalise({ chemistry: "kh", source: KH })).toEqual({
      chemistry: "kh",
      source: KH,
    });
    // Legacy { parameter, entity }
    expect(normalise({ parameter: "fe", entity: FE, name: "Iron" })).toEqual({
      chemistry: "fe",
      source: FE,
      name: "Iron",
    });
    expect(
      normalise({ chemistry: "kh", source: KH, ranges: [1, 2, 3, 4] }),
    ).toEqual({ chemistry: "kh", source: KH, ranges: [1, 2, 3, 4] });
    expect(normalise(null)).toBeNull();
    expect(normalise({ chemistry: "kh" })).toBeNull();
    expect(normalise({ source: KH })).toBeNull();
  });
});

describe("parameter_ranges", () => {
  it("prefers the source's ranges, then the configured, then the usual", () => {
    const hass = makeHass();
    expect(parameter_ranges(hass, { chemistry: "fe", source: FE })).toEqual([
      0, 1, 2, 3,
    ]);
    expect(
      parameter_ranges(hass, {
        chemistry: "kh",
        source: KH,
        ranges: [1, 2, 3, 4],
      }),
    ).toEqual([1, 2, 3, 4]);
    expect(parameter_ranges(hass, { chemistry: "kh", source: KH })).toEqual(
      DEFAULT_RANGES.kh,
    );
    expect(
      parameter_ranges(hass, { chemistry: "zz", source: TEMP }),
    ).toBeNull();
  });
});

describe("gauge helpers", () => {
  it("gauge_scale pads the acceptable band and keeps the value in view", () => {
    expect(gauge_scale([400, 415, 445, 460])).toEqual([385, 475]);
    // A value past an end widens the scale
    expect(gauge_scale([400, 415, 445, 460], 380)).toEqual([380, 475]);
    expect(gauge_scale([400, 415, 445, 460], 500)).toEqual([385, 500]);
    // A zero-width band still yields a usable scale
    const [lo, hi] = gauge_scale([8, 8, 8, 8]);
    expect(hi).toBeGreaterThan(lo);
  });

  it("gauge_scale stops at zero for a concentration (issue #136)", () => {
    // NH3 [0, 0, 0.02, 0.05]: the padding no longer goes to -0.0125 ppm
    const [lo, hi] = gauge_scale([0, 0, 0.02, 0.05]);
    expect(lo).toBe(0);
    expect(hi).toBeCloseTo(0.0625, 9);
    // A negative reading still widens it, to stay in view
    expect(gauge_scale([0, 0, 0.02, 0.05], -0.01)[0]).toBe(-0.01);
    // Bounds below zero keep their padding (an ORP, a difference...)
    expect(gauge_scale([-10, -5, 5, 10])[0]).toBe(-15);
  });

  it("apply_order puts the named chemistries first", () => {
    const list = ["kh", "nh3", "ph", "temperature"].map((chemistry) => ({
      chemistry,
      source: `sensor.${chemistry}`,
    }));
    const names = (o: unknown) => apply_order(list, o).map((p) => p.chemistry);
    expect(names(["ph", "nh3"])).toEqual(["ph", "nh3", "kh", "temperature"]);
    // Duplicates and junk are ignored, the unnamed keep their order
    expect(names(["temperature", 3, "temperature", "zz"])).toEqual([
      "temperature",
      "kh",
      "nh3",
      "ph",
    ]);
    expect(names(undefined)).toEqual(["kh", "nh3", "ph", "temperature"]);
    expect(names([])).toEqual(["kh", "nh3", "ph", "temperature"]);
    expect(names("ph")).toEqual(["kh", "nh3", "ph", "temperature"]);
  });

  it("resolve_parameters honours order, with or without an aquarium", () => {
    const listed = {
      parameters: [
        { chemistry: "kh", source: "sensor.kh" },
        { chemistry: "ph", source: "sensor.ph" },
      ],
    };
    expect(
      resolve_parameters({}, { ...listed, order: ["ph"] }).map(
        (p) => p.chemistry,
      ),
    ).toEqual(["ph", "kh"]);
    expect(
      resolve_parameters(makeTwoTanks(), {
        aquarium: "a1b2",
        order: ["temperature"],
        parameters: [{ chemistry: "temperature", source: "sensor.t" }],
      })[0]?.chemistry,
    ).toBe("temperature");
  });

  it("scale_pct places and clamps a value", () => {
    expect(scale_pct(5, 0, 10)).toBe(50);
    expect(scale_pct(-1, 0, 10)).toBe(0);
    expect(scale_pct(11, 0, 10)).toBe(100);
    expect(scale_pct(5, 10, 10)).toBe(0);
  });

  it("trend reads the direction with a dead-band", () => {
    expect(trend([])).toBeNull();
    expect(trend([5])).toBeNull();
    expect(trend([5, 6, 7, 8, 9, 10])).toBe("up");
    expect(trend([10, 9, 8, 7, 6, 5])).toBe("down");
    expect(trend([8.0, 8.01, 7.99, 8.0, 8.0, 8.01])).toBe("flat");
    // NaN samples are ignored
    expect(trend([NaN, NaN])).toBeNull();
  });
});

describe("ReefParametersCard.zone", () => {
  it("tells the zone of a value", () => {
    const r = [6.5, 7.5, 9.5, 12];
    expect(ReefParametersCard.zone(8, r)).toBe("desired");
    expect(ReefParametersCard.zone(7, r)).toBe("acceptable");
    expect(ReefParametersCard.zone(10, r)).toBe("acceptable");
    expect(ReefParametersCard.zone(5, r)).toBe("danger");
    expect(ReefParametersCard.zone(13, r)).toBe("danger");
    expect(ReefParametersCard.zone(NaN, r)).toBe("");
    expect(ReefParametersCard.zone(8, null)).toBe("");
  });
});

async function makeCard(config: any, hass: any = makeHass()) {
  const card = document.createElement(
    "reef-parameters-card",
  ) as ReefParametersCard;
  card.setConfig(config);
  card.hass = hass;
  document.body.appendChild(card);
  await card.updateComplete;
  return card;
}

describe("reef-parameters-card", () => {
  it("lays out as many columns as asked (issue #142)", async () => {
    const grid = async (config: any) => {
      const card = await makeCard(config);
      const el = card.shadowRoot!.querySelector(".grid") as HTMLElement;
      const out = [
        el.classList.contains("columns"),
        el.style.getPropertyValue("--rp-columns"),
        card.getCardSize(),
      ];
      card.remove();
      return out;
    };
    // Automatic, or not a number of columns: the two usual ones
    expect(await grid({})).toEqual([false, "", 3]);
    expect(await grid({ columns: "x" })).toEqual([false, "", 3]);
    expect(await grid({ columns: 0 })).toEqual([false, "", 3]);
    expect(await grid({ columns: 1 })).toEqual([true, "1", 5]);
    expect(await grid({ columns: 4 })).toEqual([true, "4", 3]);
    expect(await grid({ columns: 40 })).toEqual([true, "6", 3]);
  });

  it("draws the backed chemistries by default", async () => {
    const card = await makeCard({});
    const params = card.shadowRoot!.querySelectorAll(".parameter");
    expect(params).toHaveLength(2);
    // Sorted by chemistry: ca then kh
    expect(params[1]!.querySelector(".name")!.textContent).toBe("KH");
    expect(params[1]!.querySelector(".value")!.className).toContain("desired");
    expect(card.getCardSize()).toBe(3);
    // A zone gauge is drawn with a marker, and a target label
    expect(params[1]!.querySelector(".gauge .marker")).toBeTruthy();
    // The band of the value is bright, the others dimmed (issue #141)
    const bands = [...params[1]!.querySelectorAll(".gauge i")] as HTMLElement[];
    expect(bands.map((band) => band.className)).toEqual([
      "",
      "",
      "active",
      "",
      "",
    ]);
    expect(
      bands.map((band) => band.getAttribute("style")!.includes("color-mix")),
    ).toEqual([true, true, false, true, true]);
    expect(params[1]!.querySelector(".scale")!.textContent).toContain("target");
    // A reeftank sensor keeps its results: the sparkline reads them, editable
    const chart: any = params[1]!.querySelector("history-chart");
    expect(chart.conf.points_attribute).toBe("measurements");
    expect(chart.conf.hours).toBe(90 * 24);
    expect(params[1]!.querySelector("button")).toBeTruthy();
    card.remove();
  });

  it("draws the configured chemistries, new and legacy shapes", async () => {
    const hass = makeHass();
    const card = await makeCard(
      {
        title: "Tests",
        days: 30,
        parameters: [
          { chemistry: "temperature", source: TEMP, name: "Temp" },
          { parameter: "fe", entity: FE },
          // An unknown chemistry on a source with no ranges: a chart drawn
          // without zones
          { chemistry: "zz", source: TEMP },
          { chemistry: "gone", source: "sensor.gone" },
          null,
          { chemistry: "kh" },
        ],
      },
      hass,
    );
    expect(card.shadowRoot!.querySelector("h1")!.textContent).toBe("Tests");
    const params = card.shadowRoot!.querySelectorAll(".parameter");
    expect(params).toHaveLength(4);
    expect(params[0]!.querySelector(".name")!.textContent).toBe("Temp");
    // A probe: from the recorder, read-only
    const chart: any = params[0]!.querySelector("history-chart");
    expect(chart.conf.points_attribute).toBeUndefined();
    expect(chart.conf.hours).toBe(30 * 24);
    expect(params[0]!.querySelector("button")).toBeNull();
    expect(params[1]!.querySelector(".name")!.textContent).toBe("Fe");
    // Unknown chemistry: a chart with no zones
    const zz: any = params[2]!.querySelector("history-chart");
    expect(zz.conf.zones).toBeUndefined();
    // A chemistry whose source is gone: no value, no chart
    expect(params[3]!.querySelector(".value")!.textContent).toContain("–");
    expect(params[3]!.querySelector("history-chart")).toBeNull();

    // The charts are built once and follow hass
    const next = makeHass();
    card.hass = next;
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector("history-chart")).toBe(chart);
    expect(chart.hass).toBe(next);
    expect(card.hass).toBe(next);
    card.remove();
  });

  it("labels each tile with its source and shows a trend once data loads", async () => {
    const card = await makeCard({ stats: false });
    const chips = Array.from(card.shadowRoot!.querySelectorAll(".src")).map(
      (c: any) => c.textContent.trim(),
    );
    expect(chips).toContain("reeftank");
    expect(chips).toContain("redsea");
    // No history yet: no arrow, and an empty (but present) sparkline
    expect(card.shadowRoot!.querySelector(".trend")).toBeNull();
    expect(card.shadowRoot!.querySelector(".spark.empty")).toBeTruthy();
    expect(card.shadowRoot!.querySelector(".spark polyline")).toBeNull();
    // Feed the sparklines some rising points and re-render
    for (const chart of (card as any)._charts.values())
      chart.series = [{ points: [{ v: 7 }, { v: 7.5 }, { v: 8 }, { v: 8.4 }] }];
    card.requestUpdate();
    await card.updateComplete;
    const arrow = card.shadowRoot!.querySelector(".trend")!;
    expect(arrow.textContent!.trim()).toBe("↑");
    // The trend is coloured like its value (KH 8.2 is desired)
    expect(arrow.className).toContain("desired");
    // A clean sparkline line is now drawn
    expect(card.shadowRoot!.querySelector(".spark polyline")).toBeTruthy();
    // Shaded down to the bottom of the graph, unless told not to (issue #143)
    const fill = card.shadowRoot!.querySelector(".spark .fill")!;
    expect(fill.getAttribute("points")).toMatch(/^0,30 .* 100,30$/);
    const config = (card as any)._config;
    (card as any)._config = { ...config, graph_fill: false };
    card.requestUpdate();
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector(".spark .fill")).toBeNull();
    (card as any)._config = config;
    card.requestUpdate();
    await card.updateComplete;
    // Its min/max are labelled on the ordinate, so the amplitude is readable
    const scale = card.shadowRoot!.querySelector(".spark-scale")!;
    const bounds = Array.from(scale.querySelectorAll("span")).map((s: any) =>
      s.textContent.trim(),
    );
    expect(bounds).toEqual(["8.4", "7"]);
    card.remove();
  });

  it("opens the sensor more-info on a sparkline click", async () => {
    const card = await makeCard({});
    for (const chart of (card as any)._charts.values())
      chart.series = [{ points: [{ v: 7 }, { v: 8 }] }];
    card.requestUpdate();
    await card.updateComplete;
    let opened = "";
    card.addEventListener("hass-more-info", (e: any) => {
      opened = e.detail.entityId;
    });
    card
      .shadowRoot!.querySelector(".spark")!
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(opened).toBeTruthy();
    card.remove();
  });

  it("rounds sub-unit scales to two decimals (phosphate)", async () => {
    const hass = makeHass();
    hass.states["sensor.po4"] = {
      state: "0.05",
      attributes: { unit_of_measurement: "ppm" },
    };
    hass.entities["sensor.po4"] = { platform: "template" };
    const card = await makeCard(
      { parameters: [{ chemistry: "po4", source: "sensor.po4" }] },
      hass,
    );
    // Sub-unit bounds are shown with two decimals
    expect(card.shadowRoot!.querySelector(".scale")!.textContent).toMatch(
      /\d\.\d{2}\b/,
    );
    card.remove();
  });

  it("tells when nothing is followed", async () => {
    const hass = makeHass();
    hass.entities = {};
    const card = await makeCard({}, hass);
    expect(card.shadowRoot!.querySelector(".empty")).toBeTruthy();
    expect(card.shadowRoot!.querySelector("h1")!.textContent).toBe(
      "Water parameters",
    );
    card.remove();
  });

  it("heads the card with the followed aquarium's name", async () => {
    const card = await makeCard({ aquarium: "a1b2" }, makeTwoTanks());
    expect(card.shadowRoot!.querySelector("h1")!.textContent).toBe(
      "Water parameters — Reefer 425",
    );
    // Only that tank's chemistries, never the other one's magnesium
    expect(
      [...card.shadowRoot!.querySelectorAll(".parameter .name")].map(
        (n) => n.textContent,
      ),
    ).toEqual(["Ca", "KH"]);
    card.remove();
  });

  it("keeps a title of one's own over the aquarium's name", async () => {
    const card = await makeCard(
      { aquarium: "a1b2", title: "Mes tests" },
      makeTwoTanks(),
    );
    expect(card.shadowRoot!.querySelector("h1")!.textContent).toBe("Mes tests");
    card.remove();
  });

  it("refuses parameters that are not a list", () => {
    const card = new ReefParametersCard();
    card.setConfig(undefined as any);
    expect(() => card.setConfig({ parameters: "kh" } as any)).toThrow();
  });

  it("offers the aquarium it finds as its first configuration", () => {
    // Following the tank beats freezing a list: a chemistry tested later
    // turns up by itself.
    expect(ReefParametersCard.getStubConfig(makeHass())).toEqual({
      aquarium: "a1b2",
    });
  });

  it("falls back to the chemistries found when no aquarium is known", () => {
    const hass = makeHass();
    delete hass.states[KH].attributes.aquarium;
    expect(ReefParametersCard.getStubConfig(hass)).toEqual({
      parameters: auto_follow(hass),
    });
  });

  it("opens the results of a source to record a test", async () => {
    const card = await makeCard({});
    const button = card.shadowRoot!.querySelector(
      ".parameter button",
    ) as HTMLElement;
    const proto: any = HTMLDialogElement.prototype;
    const show = proto.showModal;
    const close = proto.close;
    proto.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    proto.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    });
    button.click();
    await card.updateComplete;
    await card.updateComplete;
    const dialog: any = card.shadowRoot!.querySelector("dialog");
    expect(dialog.hasAttribute("open")).toBe(true);
    const editor: any = dialog.querySelector("reef-measurement-history");
    // The first tile (ca) is the head; its source opens
    expect(editor.entity_id).toBe(CA);
    // Opened again while open: kept
    card.edit(CA);
    await card.updateComplete;
    expect(proto.showModal).toHaveBeenCalledTimes(1);
    (dialog.querySelector("header button") as HTMLElement).click();
    await card.updateComplete;
    expect(card._editing).toBe("");
    expect(card.shadowRoot!.querySelector("dialog")).toBeNull();

    // Without modal support
    proto.showModal = undefined;
    proto.close = undefined;
    card.edit(CA);
    await card.updateComplete;
    await card.updateComplete;
    const bare: any = card.shadowRoot!.querySelector("dialog");
    expect(bare.hasAttribute("open")).toBe(true);
    card.close();
    expect(bare.hasAttribute("open")).toBe(false);
    card.close();
    proto.showModal = show;
    proto.close = close;
    card.remove();
  });
});

describe("light readings (issue #139)", () => {
  const hass: any = {
    states: {
      "sensor.reef_par": {
        state: "13",
        attributes: { unit_of_measurement: "\u03bcmol/m²/s" },
      },
      "sensor.reef_lux": {
        state: "499",
        attributes: { unit_of_measurement: "lx", device_class: "illuminance" },
      },
      "sensor.hall": {
        state: "20",
        attributes: { unit_of_measurement: "lx", device_class: "illuminance" },
      },
      "sensor.reef_kelvin": {
        state: "11333",
        attributes: { unit_of_measurement: "K" },
      },
      // "par" is a word too: not a PAR sensor
      "sensor.energie_par_jour": {
        state: "3",
        attributes: { unit_of_measurement: "kWh" },
      },
      "sensor.no_unit": { state: "3", attributes: {} },
    },
  };
  hass.entities = Object.fromEntries(
    Object.keys(hass.states).map((id) => [id, { platform: "seneye" }]),
  );

  it("finds the PAR, lux and colour temperature sensors", () => {
    expect(compatible_entities(hass, "par")).toEqual(["sensor.reef_par"]);
    expect(compatible_entities(hass, "lux")).toEqual([
      "sensor.reef_lux",
      "sensor.hall",
    ]);
    expect(compatible_entities(hass, "kelvin")).toEqual(["sensor.reef_kelvin"]);
  });

  it("shows them without zones, unless bounds are configured", async () => {
    const card = await makeCard(
      {
        display_style: "gauge",
        parameters: [
          { chemistry: "par", source: "sensor.reef_par" },
          {
            chemistry: "lux",
            source: "sensor.reef_lux",
            ranges: [100, 200, 600, 900],
          },
        ],
      },
      hass,
    );
    const tiles = card.shadowRoot!.querySelectorAll(".parameter");
    expect(tiles[0]!.querySelector(".name")!.textContent).toBe("PAR");
    expect(tiles[0]!.querySelector(".dial, .gauge")).toBeNull();
    expect(tiles[0]!.querySelector(".value")!.textContent).toContain("13");
    expect(tiles[1]!.querySelector(".dial")).toBeTruthy();
    card.remove();
  });
});

describe("water and units of the bounds (issue #136)", () => {
  it("takes the usual bounds of the water, in the unit of the source", () => {
    const hass = makeHass();
    hass.states[TEMP].attributes.unit_of_measurement = "°F";
    hass.states["sensor.nh4"] = {
      state: "69.63",
      attributes: { unit_of_measurement: "ppb" },
    };
    const of = (chemistry: string, source: string, water?: any) =>
      parameter_ranges(hass, { chemistry, source }, water);
    expect(of("nh4", "sensor.nh4", "freshwater")).toEqual([0, 0, 100, 250]);
    expect(of("temperature", TEMP)![1]).toBeCloseTo(75.2);
    expect(of("ph", "sensor.x", "freshwater")).toEqual([6, 6.5, 7.8, 8.2]);
    expect(of("ca", CA, "freshwater")).toBeNull();
    // Bounds being typed, not in order yet: no zones
    expect(
      parameter_ranges(hass, {
        chemistry: "kh",
        source: KH,
        ranges: [9, 7, 8, 10],
      }),
    ).toBeNull();
  });

  it("reads the water of the aquarium followed, unless configured", () => {
    const hass = makeHass();
    hass.entities[KH].device_id = "tank";
    hass.states["sensor.volume"] = {
      state: "300",
      attributes: { water_type: "freshwater" },
    };
    hass.entities["sensor.volume"] = {
      platform: "reeftank",
      device_id: "tank",
    };
    expect(config_water(hass, { aquarium: "a1b2" })).toBe("freshwater");
    expect(config_water(hass, { aquarium: "a1b2", water: "marine" })).toBe(
      "marine",
    );
    expect(config_water(hass, { aquarium: "other" })).toBe("marine");
    expect(config_water(hass, {})).toBe("marine");
  });
});

describe("gauge, colours, gradient and statistics (issue #140)", () => {
  const feed = async (card: any, points: any[]) => {
    for (const chart of card._charts.values()) chart.series = [{ points }];
    card.requestUpdate();
    await card.updateComplete;
  };

  it("draws a dial with the colours of the parameter, then the card's", async () => {
    const card = await makeCard({
      display_style: "gauge",
      colors: ["#000001", "#000002", null, null, null],
      parameters: [
        {
          chemistry: "kh",
          source: KH,
          colors: ["#0000ff", null, "red;} evil", null, null],
        },
      ],
    });
    const arcs = [...card.shadowRoot!.querySelectorAll(".dial path")].map(
      (p) => p.getAttribute("style") ?? "",
    );
    // Five zones and the needle
    expect(arcs).toHaveLength(6);
    expect(arcs[0]).toContain("#0000ff");
    expect(arcs[1]).toContain("#000002");
    expect(arcs[2]).toContain("--success-color");
    expect(card.shadowRoot!.querySelector(".gauge")).toBeNull();
    expect(card.shadowRoot!.querySelector(".dial .value")).toBeTruthy();
    card.remove();
  });

  it("draws no needle nor zone colour without a value", async () => {
    const hass = makeHass();
    hass.states[KH].state = "unknown";
    const conf = { parameters: [{ chemistry: "kh", source: KH }] };
    const card = await makeCard({ ...conf, display_style: "gauge" }, hass);
    expect(card.shadowRoot!.querySelector(".needle")).toBeNull();
    card.remove();
    const bar = await makeCard(conf, hass);
    expect(bar.shadowRoot!.querySelector(".gauge")).toBeTruthy();
    expect(bar.shadowRoot!.querySelector(".marker")).toBeNull();
    bar.remove();
  });

  it("colours the curve by its values", async () => {
    const card: any = await makeCard({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    await feed(card, [
      { t: 1, v: 7 },
      { t: 2, v: 13 },
    ]);
    const root = card.shadowRoot!;
    const gradient = root.querySelector("linearGradient")!;
    expect(root.querySelector("polyline")!.getAttribute("stroke")).toBe(
      `url(#${gradient.id})`,
    );
    const stops = [...gradient.querySelectorAll("stop")] as Element[];
    const offsets = stops.map((s) => Number(s.getAttribute("offset")));
    expect(offsets[0]).toBe(0);
    expect(offsets.at(-1)).toBe(1);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    // Under it, the same colours go from left to right (issue #143)
    const area = root.querySelectorAll("linearGradient")[1]!;
    expect(root.querySelector(".fill")!.getAttribute("fill")).toBe(
      `url(#${area.id})`,
    );
    expect(area.getAttribute("y1")).toBe(area.getAttribute("y2"));
    expect(area.querySelectorAll("stop").length).toBeGreaterThan(5);
    // The low values are at the bottom
    expect(Number(gradient.getAttribute("y1"))).toBeGreaterThan(
      Number(gradient.getAttribute("y2")),
    );
    card.remove();
  });

  it("gives the minimum, the average and the maximum, dated", async () => {
    const card: any = await makeCard({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    expect(card.shadowRoot.querySelector(".stats")).toBeNull();
    const now = Date.now();
    await feed(card, [
      { t: now - 3000, v: 7 },
      { t: now - 2000, v: 8 },
      { v: 9 },
    ]);
    const cells = [...card.shadowRoot.querySelectorAll(".stats b")].map(
      (b: any) => b.textContent,
    );
    expect(cells).toEqual(["7", "8", "9"]);
    expect(card.shadowRoot.querySelectorAll(".stats time")).toHaveLength(2);
    // The bounds of the curve are not written twice
    expect(card.shadowRoot.querySelector(".spark-scale")).toBeNull();
    expect(
      [0.0123, 6.984, 27.74, 432.4].map((v) => ReefParametersCard.precise(v)),
    ).toEqual([0.012, 6.98, 27.7, 432]);
    card.remove();
  });

  it("follows the recorder for a tank sensor fed by a monitor", async () => {
    const hass = makeHass();
    hass.states[KH].attributes.source_entity = "sensor.seneye";
    const card: any = await makeCard(
      { parameters: [{ chemistry: "kh", source: KH }] },
      hass,
    );
    const chart = card.shadowRoot.querySelector("history-chart");
    expect(chart.conf.points_attribute).toBeUndefined();
    card.remove();
  });

  it("merges the colours of an override", () => {
    const [kh] = resolve_parameters(makeHass(), {
      aquarium: "a1b2",
      parameters: [{ chemistry: "kh", colors: ["#fff"] }],
    });
    expect(kh).toMatchObject({ source: KH, colors: ["#fff"] });
  });
});
