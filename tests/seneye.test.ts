// Seneye monitors (krisrice1990-alt/seneye): entity resolution, the level of
// each reading, and the view in both looks (rings, gauges).
import { afterEach, describe, expect, it } from "vitest";

import { domain_of, resolve_device_model } from "../src/utils/common";
import { RSDevice } from "../src/devices/device";
import { KNOWN_DEVICE_DOMAINS } from "../src/utils/constants";
import {
  gauge_position,
  level_of,
  name_suffix,
  number_state,
  resolve_seneye_entities,
  short_value,
  shown_readings,
  slide_level,
  smooth_path,
  spectrum_entities,
  trend_of,
  zones_of,
} from "../src/utils/seneye";
import { DEFAULT_RANGES } from "../src/base/reef_parameters";
import "../src/devices/index";

// ── Fixture: a Seneye as the integration registers it ───────────────────────

type Over = Partial<{
  model: string;
  temp: string;
  temp_trend: string;
  nh3: string;
  ph: string;
  ph_status: string;
  slide_days: string;
  disconnected: string;
  stale: string;
  water: string;
  wrong: string;
  expired: string;
  maintenance: string;
}>;

function make_hass(over: Over = {}) {
  const model = over.model ?? "Seneye Reef";
  const device = {
    id: "dev_sen",
    identifiers: [["seneye", "acct_100001"]],
    connections: [],
    manufacturer: "Seneye",
    model,
    name: "Reef",
    disabled_by: null,
    primary_config_entry: "ce_sen",
  };
  const entities: Record<string, any> = {};
  const states: Record<string, any> = {};
  const add = (id: string, state: string, attributes: any = {}) => {
    entities[id] = { entity_id: id, device_id: "dev_sen" };
    states[id] = { entity_id: id, state, attributes };
  };
  add("sensor.reef_temperature", over.temp ?? "25.6", {
    device_class: "temperature",
    unit_of_measurement: "°C",
    trend: over.temp_trend ?? "1",
    status: "0",
  });
  add("sensor.reef_ph", over.ph ?? "8.18", {
    trend: "0",
    status: over.ph_status ?? "0",
    unit_of_measurement: "pH",
  });
  add("sensor.reef_ammonia_nh3", over.nh3 ?? "0.002", {
    trend: "-1",
    unit_of_measurement: "mg/L",
  });
  add("sensor.reef_ammonium_nh4", "0.02", { unit_of_measurement: "mg/L" });
  add("sensor.reef_oxygen_o2", "6.7", { unit_of_measurement: "mg/L" });
  add("sensor.reef_par", "250", { unit_of_measurement: "µmol/s·m²" });
  add("sensor.reef_status", "Connected");
  add("sensor.reef_slide_days_left", over.slide_days ?? "21");
  add("binary_sensor.reef_disconnected", over.disconnected ?? "off");
  add("binary_sensor.reef_stale_readings", over.stale ?? "off");
  add("binary_sensor.reef_out_of_water", over.water ?? "off");
  add("binary_sensor.reef_wrong_slide", over.wrong ?? "off");
  add("binary_sensor.reef_slide_expired", over.expired ?? "off");
  add("binary_sensor.reef_maintenance_active", over.maintenance ?? "off");
  // An entity of another device is ignored
  entities["sensor.other_ph"] = {
    entity_id: "sensor.other_ph",
    device_id: "x",
  };
  states["sensor.other_ph"] = { state: "7", attributes: {} };
  return {
    states,
    entities,
    devices: { dev_sen: device },
    callService: () => {},
    language: "en",
  } as any;
}

async function mount(hass: any, user_config: any = {}) {
  const dev = hass.devices.dev_sen;
  const tag = RSDevice.tag_for_model("seneye", dev.model);
  const info = {
    name: "Reef",
    key: "dev_sen",
    uid: "acct_100001",
    elements: [dev],
  };
  const el: any = RSDevice.create_device(tag, hass, user_config, info);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

describe("seneye helpers", () => {
  it("derives the object id suffix of a name", () => {
    expect(name_suffix("Ammonia (NH3)")).toBe("_ammonia_nh3");
    expect(name_suffix("Slide days left")).toBe("_slide_days_left");
  });

  it("finds the entities by name, then by what their state says", () => {
    const hass = make_hass();
    const found = resolve_seneye_entities(hass, ["dev_sen"]);
    expect(found.nh3).toBe("sensor.reef_ammonia_nh3");
    expect(found.ph).toBe("sensor.reef_ph");
    expect(found.slide_days_left).toBe("sensor.reef_slide_days_left");
    expect(found.slide_expired).toBe("binary_sensor.reef_slide_expired");
    expect(Object.values(found)).not.toContain("sensor.other_ph");
    // Renamed by the user: found by device class or by its name
    hass.entities["sensor.tank_heat"] =
      hass.entities["sensor.reef_temperature"];
    hass.states["sensor.tank_heat"] = hass.states["sensor.reef_temperature"];
    delete hass.entities["sensor.reef_temperature"];
    hass.entities["sensor.free_nh3"] = { device_id: "dev_sen" };
    hass.states["sensor.free_nh3"] = {
      state: "0.1",
      attributes: { friendly_name: "Free NH3" },
    };
    delete hass.entities["sensor.reef_ammonia_nh3"];
    const again = resolve_seneye_entities(hass, ["dev_sen"]);
    expect(again.temperature).toBe("sensor.tank_heat");
    expect(again.nh3).toBe("sensor.free_nh3");
    expect(resolve_seneye_entities(undefined, ["dev_sen"])).toEqual({});
  });

  it("grades a value by its zones, else by Seneye's status", () => {
    const zones = [23, 24, 27, 28];
    expect(level_of(25, zones)).toBe("ok");
    expect(level_of(27.5, zones)).toBe("warn");
    expect(level_of(29, zones)).toBe("bad");
    expect(level_of(null, zones)).toBe("off");
    expect(level_of(7.1, null, "0")).toBe("ok");
    expect(level_of(7.1, null, "1")).toBe("bad");
    expect(level_of(7.1, null)).toBe("ok");
  });

  it("uses the bands of the water, and the user's first", () => {
    const R = DEFAULT_RANGES;
    expect(zones_of("ph", R, "marine")).toEqual(R.ph);
    expect(zones_of("ph", R, "freshwater")).toEqual([6, 6.5, 7.8, 8.2]);
    expect(zones_of("ph", R, null)).toBeNull();
    // Ammonia is toxic in any water
    expect(zones_of("nh3", R, null)).toEqual(R.nh3);
    expect(zones_of("ph", R, null, { ph: [6, 6.5, 7.5, 8] })).toEqual([
      6, 6.5, 7.5, 8,
    ]);
    expect(zones_of("ph", R, "marine", { ph: [1, 2] })).toEqual(R.ph);
    expect(zones_of("ph", R, "marine", { ph: [4, 3, 2, 1] })).toEqual(R.ph);
    expect(zones_of("par", R, "marine")).toBeNull();
  });

  it("reads trends, gauges, slide levels and numbers", () => {
    expect(trend_of("1")).toBe(1);
    expect(trend_of("-3")).toBe(-1);
    expect(trend_of("0")).toBe(0);
    expect(trend_of(undefined)).toBeNull();
    expect(trend_of("x")).toBeNull();
    expect(gauge_position(25.5, [23, 24, 27, 28])).toBe(0.5);
    expect(gauge_position(40, [23, 24, 27, 28])).toBe(1);
    expect(gauge_position(null, [23, 24, 27, 28])).toBe(0.5);
    expect(gauge_position(1, [1, 1, 1, 1])).toBe(0.5);
    expect(slide_level(20, false, false)).toBe("ok");
    expect(slide_level(3, false, false)).toBe("warn");
    expect(slide_level(0, false, false)).toBe("bad");
    expect(slide_level(20, true, false)).toBe("bad");
    expect(slide_level(20, false, true)).toBe("bad");
    expect(slide_level(null, false, false)).toBe("off");
    const hass = make_hass({ nh3: "unavailable" });
    expect(number_state(hass, "sensor.reef_ammonia_nh3")).toBeNull();
    expect(number_state(hass, "sensor.reef_ph")).toBe(8.18);
    expect(number_state(hass, undefined)).toBeNull();
    expect(number_state(undefined, "sensor.reef_ph")).toBeNull();
  });
});

// ── Device detection ────────────────────────────────────────────────────────

describe("seneye device detection", () => {
  it("is recognised by its domain and named by its model", () => {
    const hass = make_hass();
    const dev = hass.devices.dev_sen;
    expect(domain_of(dev.identifiers, dev)).toBe("seneye");
    expect(KNOWN_DEVICE_DOMAINS.seneye?.tag_prefix).toBe("seneye");
    expect(
      resolve_device_model(
        hass,
        { name: "x", elements: [dev] } as any,
        "seneye",
        "Seneye Reef",
      ),
    ).toBe("Seneye Reef");
    for (const model of ["Seneye Reef", "Seneye Home", "Seneye Pond"])
      expect(
        customElements.get(RSDevice.tag_for_model("seneye", model)),
      ).toBeTruthy();
  });
});

// ── View ────────────────────────────────────────────────────────────────────

describe("Seneye view", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("draws rings coloured by level, with the trends", async () => {
    const el = await mount(make_hass({ temp: "27.5" }));
    const root = el.shadowRoot;
    expect(el.style_of()).toBe("rings");
    expect(el.is_on()).toBe(true);
    expect(root.querySelector(".sn-img").getAttribute("src")).toContain(
      "seneye",
    );
    expect(root.querySelector(".dial-temperature").className).toContain(
      "level-warn",
    );
    expect(root.querySelector(".dial-nh3").className).toContain("level-ok");
    expect(root.querySelector(".dial-ph").className).toContain("level-ok");
    expect(root.querySelector(".dial-temperature .trend-1")).not.toBeNull();
    expect(root.querySelector(".dial-nh3 .trend--1")).not.toBeNull();
    expect(root.querySelector(".dial-ph .trend-0")).not.toBeNull();
    expect(root.querySelector(".dial-slide").className).toContain("level-ok");
    // Reef extras beside the face
    expect(root.querySelector(".row-nh4")).not.toBeNull();
    expect(root.querySelector(".row-o2 .sn-dot.lv-ok")).not.toBeNull();
    expect(root.querySelector(".row-par")).not.toBeNull();
    expect(root.querySelector(".row-lux")).toBeNull();
    // The slide is on the monitor, not beside it too
    expect(root.querySelector(".dial-slide").textContent).toContain("21");
    expect(root.querySelector(".row-slide")).toBeNull();
    expect(root.querySelectorAll(".sn-chip")).toHaveLength(0);
  });

  it("shows an ammonia alert, an expiring slide and no value as grey", async () => {
    const el = await mount(
      make_hass({ nh3: "0.08", slide_days: "3", ph: "unavailable" }),
    );
    const root = el.shadowRoot;
    expect(root.querySelector(".dial-nh3").className).toContain("level-bad");
    expect(root.querySelector(".dial-nh3").className).toContain("blink-slow");
    expect(root.querySelector(".dial-slide").className).toContain("level-warn");
    expect(root.querySelector(".dial-ph").className).toContain("level-off");
    expect(root.querySelector(".dial-ph .sn-trend")).toBeNull();
  });

  it("draws the light spectrum as reported, from its own source", async () => {
    const hass = make_hass();
    const add = (id: string, state: string, attributes: any = {}) => {
      hass.entities[id] = { entity_id: id, device_id: "dev_sen" };
      hass.states[id] = { entity_id: id, state, attributes };
    };
    // Without them: no bars, and no option
    const none = await mount(hass);
    expect(none.shadowRoot.querySelector(".sn-spectrum")).toBeNull();
    const at = { measured_at: "2026-12-23T08:00:00+00:00" };
    // Named when their source was not known yet, the green one renamed
    add("sensor.reef_light_red", "20.4", { widget: "par", ...at });
    add("sensor.my_green", "130", {
      widget: "par",
      friendly_name: "Reef PAR light green",
    });
    add("sensor.reef_light_blue", "unavailable");
    add("sensor.reef_lux_light_red", "10", { widget: "lux" });
    add("sensor.reef_lux_light_green_2", "60", {
      widget: "lux",
      measured_at: "?",
    });
    add("sensor.reef_lux_light_blue", "30", { widget: "lux", stale: true });
    hass.entities = { ...hass.entities };
    const el = await mount(hass);
    const root = el.shadowRoot;
    // "PAR light green" is not the PAR
    expect(root.querySelector(".row-par .sn-value").textContent).toContain(
      "250",
    );
    const bars = (source: string) =>
      [...root.querySelectorAll(`.spectrum-${source} .sn-channel`)].map(
        (row: any) => [
          row.querySelector(".sn-value").textContent.trim(),
          row.querySelector("i").style.width,
        ],
      );
    // Over 100, the scale follows
    expect(bars("par")[1]).toEqual(["130.0 %", "100%"]);
    expect(bars("par")[2]).toEqual(["—", "0%"]);
    expect(bars("lux")).toEqual([
      ["10.0 %", "10%"],
      ["60.0 %", "60%"],
      ["—", "0%"],
    ]);
    expect(root.querySelector(".spectrum-par").title).not.toBe("");
    expect(root.querySelector(".spectrum-lux").title).toBe("");
    let opened = "";
    el.addEventListener(
      "hass-more-info",
      (e: any) => (opened = e.detail.entityId),
    );
    root.querySelector(".spectrum-par .channel-blue").click();
    expect(opened).toBe("");
    root.querySelector(".spectrum-par .channel-green").click();
    expect(opened).toBe("sensor.my_green");
    // A new value is drawn
    el.hass = {
      ...hass,
      states: {
        ...hass.states,
        "sensor.reef_light_blue": { state: "55", attributes: {} },
      },
    };
    await el.updateComplete;
    expect(root.querySelector(".spectrum-light").textContent).toContain("55.0");
    // Its option
    el.isEditorMode = true;
    el.requestUpdate();
    await el.updateComplete;
    expect(root.querySelector("#show_spectrum").checked).toBe(true);
    const off = await mount(hass, {
      conf: {
        "Seneye Reef": { devices: { acct_100001: { show_spectrum: false } } },
      },
    });
    expect(off.shadowRoot.querySelector(".sn-spectrum")).toBeNull();
    expect(spectrum_entities(undefined, ["dev_sen"])).toEqual([]);
  });

  it("tells when the light spectrum has no recent value", async () => {
    const make = (state: string, attributes: any = {}) => {
      const hass = make_hass();
      for (const name of ["red", "green", "blue"]) {
        const id = `sensor.reef_light_${name}`;
        hass.entities[id] = { entity_id: id, device_id: "dev_sen" };
        hass.states[id] = { entity_id: id, state, attributes };
      }
      return hass;
    };
    const row = async (hass: any, values: any = {}) =>
      (
        await mount(hass, {
          conf: { "Seneye Reef": { devices: { acct_100001: values } } },
        })
      ).shadowRoot.querySelector(".row-spectrum");
    // Unavailable, or given as an old reading, in both layouts
    const el = await mount(make("unavailable"));
    const line = el.shadowRoot.querySelector(".row-spectrum");
    expect(line.textContent).toContain("No recent reading");
    expect(line.querySelector("ha-icon")).not.toBeNull();
    expect(el.shadowRoot.querySelector(".sn-spectrum")).toBeNull();
    let opened = "";
    el.addEventListener("hass-more-info", (e: any) => {
      opened = e.detail.entityId;
    });
    line.click();
    expect(opened).toBe("sensor.reef_light_red");
    const old = make("20", { stale: true });
    const bare = await row(old, { side_style: "gauges", show_icons: false });
    expect(bare.textContent).toContain("No recent reading");
    expect(bare.querySelector("ha-icon")).toBeNull();
    // Nothing with a value, without the option, or no longer provided
    expect(await row(make("20"))).toBeNull();
    expect(await row(old, { show_spectrum: false })).toBeNull();
    expect(await row(make("unavailable", { restored: true }))).toBeNull();
    expect(await row(make_hass())).toBeNull();
  });

  it("draws the spectrum as a curve through the values", async () => {
    const hass = make_hass();
    const values = { red: 21.3, green: 28.1, blue: 50.6 };
    for (const [name, value] of Object.entries(values)) {
      const id = `sensor.reef_par_light_${name}`;
      hass.entities[id] = { entity_id: id, device_id: "dev_sen" };
      hass.states[id] = {
        entity_id: id,
        state: String(value),
        attributes: { widget: "par" },
      };
    }
    const options = (over: any) => ({
      conf: { "Seneye Reef": { devices: { acct_100001: over } } },
    });
    const el = await mount(hass, options({ spectrum_style: "curve" }));
    const root = el.shadowRoot;
    const curve = root.querySelector(".spectrum-par.sn-curve");
    expect(curve.querySelector(".sn-channel")).toBeNull();
    // Blue, green, red: each point at its value, the curve through it
    const points = [...curve.querySelectorAll(".sn-point")] as any[];
    expect(points.map((p) => p.querySelector("text").textContent)).toEqual([
      "50.6 %",
      "28.1 %",
      "21.3 %",
    ]);
    const path = curve.querySelector(".sn-line").getAttribute("d");
    for (const [i, value] of [50.6, 28.1, 21.3].entries()) {
      const circle = points[i].querySelector("circle");
      const [x, y] = ["cx", "cy"].map((a) => Number(circle.getAttribute(a)));
      expect(y).toBeCloseTo(104 - (value / 100) * 84);
      expect(path).toContain(` ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    let opened = "";
    el.addEventListener(
      "hass-more-info",
      (e: any) => (opened = e.detail.entityId),
    );
    points[0].dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(opened).toBe("sensor.reef_par_light_blue");
    // A channel missing: nothing is made up, the bars say it
    el.hass = {
      ...hass,
      states: {
        ...hass.states,
        "sensor.reef_par_light_green": { state: "unknown", attributes: {} },
      },
    };
    await el.updateComplete;
    expect(root.querySelector(".sn-curve")).toBeNull();
    expect(root.querySelector(".channel-green").textContent).toContain("—");

    // The choice, in the editor
    const editor = await mount(hass, options({}));
    editor.isEditorMode = true;
    let changed: any = null;
    editor.addEventListener(
      "config-changed",
      (e: any) => (changed = e.detail.config),
    );
    editor.requestUpdate();
    await editor.updateComplete;
    const select = editor.shadowRoot.querySelector("#spectrum_style");
    expect(select.value).toBe("bars");
    select.value = "curve";
    select.dispatchEvent(new Event("change"));
    expect(changed.conf["Seneye Reef"].devices.acct_100001.spectrum_style).toBe(
      "curve",
    );
    const off = await mount(hass, options({ show_spectrum: false }));
    off.isEditorMode = true;
    off.requestUpdate();
    await off.updateComplete;
    expect(off.shadowRoot.querySelector("#spectrum_style")).toBeNull();
  });

  it("adds no peak of its own to the curve", () => {
    // The controls stay between the points they join
    const path = smooth_path([
      [0, 0],
      [10, 5],
      [20, 50],
      [30, 0],
    ]);
    expect(path.startsWith("M0.0 0.0 C")).toBe(true);
    const ys = [...path.matchAll(/ (-?[\d.]+)(?= |$)/g)].map((m) => +m[1]);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(50);
  });

  it("draws gauges when the option says so", async () => {
    const hass = make_hass();
    const conf = {
      conf: {
        "Seneye Reef": {
          devices: { acct_100001: { display_style: "gauges" } },
        },
      },
    };
    const el = await mount(hass, conf);
    const root = el.shadowRoot;
    expect(el.style_of()).toBe("gauges");
    expect(root.querySelector(".dial-temperature.gauges")).not.toBeNull();
    expect(
      root.querySelectorAll(".dial-temperature path").length,
    ).toBeGreaterThan(2);
    expect(root.querySelector(".dial-temperature .sn-needle")).not.toBeNull();
    expect(
      root.querySelector(".dial-temperature .sn-label").textContent,
    ).toContain("25.6");
    expect(root.querySelector(".dial-nh3 .sn-label").textContent).toContain(
      ".002",
    );
    expect(root.querySelector(".dial-slide .sn-label").textContent).toContain(
      "21",
    );
    // The trends are there too
    expect(root.querySelector(".dial-temperature .trend-1")).not.toBeNull();
  });

  it("says what each gauge measures, by its mark, its unit or both", async () => {
    const shown = async (options: Record<string, boolean>) => {
      const el = await mount(make_hass(), {
        conf: {
          "Seneye Reef": {
            devices: {
              acct_100001: { display_style: "gauges", ...options },
            },
          },
        },
      });
      const mark = (key: string) =>
        el.shadowRoot.querySelector(`.dial-${key} .sn-mark`);
      return {
        texts: ["temperature", "nh3", "ph"].map((key) =>
          mark(key)?.textContent.trim(),
        ),
        icon: mark("temperature")
          ?.querySelector("ha-icon")
          ?.getAttribute("icon"),
        slide: mark("slide")?.querySelector("ha-icon")?.getAttribute("icon"),
        days: el.shadowRoot
          .querySelector(".dial-slide .sn-label")
          .textContent.trim(),
      };
    };
    expect(await shown({})).toEqual({
      texts: ["°C", "NH3mg/L", "pH"],
      icon: "mdi:thermometer",
      slide: "mdi:sim-outline",
      days: "21d",
    });
    expect(await shown({ show_units: false })).toMatchObject({
      texts: ["", "NH3", "pH"],
      icon: "mdi:thermometer",
      days: "21",
    });
    expect(await shown({ show_icons: false })).toEqual({
      texts: ["°C", "mg/L", "pH"],
      icon: undefined,
      slide: undefined,
      days: "21d",
    });
    expect(
      (await shown({ show_icons: false, show_units: false })).texts,
    ).toEqual([undefined, undefined, undefined]);
  });

  it("reads Seneye's status for the pH of a freshwater monitor", async () => {
    const el = await mount(
      make_hass({ model: "Seneye Home", ph: "7.1", ph_status: "1" }),
    );
    expect(el.config_model()).toBe("Seneye Home");
    expect(el.shadowRoot.querySelector(".dial-ph").className).toContain(
      "level-bad",
    );
    const ok = await mount(make_hass({ model: "Seneye Home", ph: "7.1" }));
    expect(ok.shadowRoot.querySelector(".dial-ph").className).toContain(
      "level-ok",
    );
  });

  it("says when the monitor is disconnected, out of water or in maintenance", async () => {
    const el = await mount(
      make_hass({
        disconnected: "on",
        water: "on",
        maintenance: "on",
        wrong: "on",
      }),
    );
    const root = el.shadowRoot;
    expect(el.is_on()).toBe(false);
    expect(root.querySelector(".sn-power.lv-bad")).not.toBeNull();
    expect(root.querySelector(".sn-cloud ha-icon").getAttribute("icon")).toBe(
      "mdi:wifi-off",
    );
    expect(root.querySelector(".sn-pic.water")).not.toBeNull();
    expect(root.querySelector(".sn-alert")).not.toBeNull();
    expect(root.querySelector(".dial-slide").className).toContain("level-bad");
    const chips = [...root.querySelectorAll(".sn-chip")].map(
      (c: any) => c.className,
    );
    expect(chips.join(" ")).toContain("chip-disconnected");
    expect(chips.join(" ")).toContain("chip-out_of_water");
    expect(chips.join(" ")).toContain("chip-wrong_slide");
    expect(chips.join(" ")).toContain("chip-maintenance_active");

    const stale = await mount(
      make_hass({ stale: "on", expired: "on", maintenance: "on" }),
    );
    const r2 = stale.shadowRoot;
    expect(r2.querySelector(".sn-cloud.lv-warn")).not.toBeNull();
    expect(r2.querySelector(".chip-slide_expired")).not.toBeNull();
    expect(r2.querySelector(".sn-maint")).not.toBeNull();
  });

  it("opens the more-info of a reading", async () => {
    const readings = ["temperature", "nh3", "ph", "par", "o2", "slide"];
    const el = await mount(make_hass(), {
      conf: { "Seneye Reef": { devices: { acct_100001: { readings } } } },
    });
    let opened = "";
    el.addEventListener(
      "hass-more-info",
      (e: any) => (opened = e.detail.entityId),
    );
    expect(el.shadowRoot.querySelector(".row-slide").textContent).toContain(
      "21",
    );
    el.shadowRoot.querySelector(".dial-nh3").click();
    expect(opened).toBe("sensor.reef_ammonia_nh3");
    el.shadowRoot.querySelector(".row-o2").click();
    expect(opened).toBe("sensor.reef_oxygen_o2");
    el.shadowRoot.querySelector(".row-slide").click();
    expect(opened).toBe("sensor.reef_slide_days_left");
  });

  it("falls back to the slide expiry date", async () => {
    const hass = make_hass();
    delete hass.entities["sensor.reef_slide_days_left"];
    const in10 = new Date(Date.now() + 10.5 * 86400000).toISOString();
    hass.entities["sensor.reef_slide_expires"] = { device_id: "dev_sen" };
    hass.states["sensor.reef_slide_expires"] = { state: in10, attributes: {} };
    const el = await mount(hass);
    expect(el.slide_days()).toBe(10);
  });

  it("offers the choice of look in its editor", async () => {
    const hass = make_hass();
    const el: any = await mount(hass);
    el.isEditorMode = true;
    let changed: any = null;
    el.addEventListener(
      "config-changed",
      (e: any) => (changed = e.detail.config),
    );
    el.requestUpdate();
    await el.updateComplete;
    // A new hass while editing changes nothing of the view
    el.hass = hass;
    const select = el.shadowRoot.querySelector("#display_style");
    expect(select).not.toBeNull();
    expect(select.querySelectorAll("option")).toHaveLength(2);
    select.value = "gauges";
    select.dispatchEvent(new Event("change"));
    expect(changed.conf["Seneye Reef"].devices.acct_100001.display_style).toBe(
      "gauges",
    );
    // Icons and units: whatever the look
    expect(el.shadowRoot.querySelector("#show_icons")).not.toBeNull();
    el.setConfig(changed);
    el.requestUpdate();
    await el.updateComplete;
    const units = el.shadowRoot.querySelector("#show_units");
    expect(units.checked).toBe(true);
    expect(el.shadowRoot.querySelector("#show_icons").checked).toBe(true);
    units.checked = false;
    units.dispatchEvent(new Event("change"));
    expect(changed.conf["Seneye Reef"].devices.acct_100001.show_units).toBe(
      false,
    );
  });
});

// ── Remaining paths ─────────────────────────────────────────────────────────

describe("Seneye corner cases", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("redraws on a new state and once the catalog bands arrive", async () => {
    const hass = make_hass();
    let asked = 0;
    hass.callWS = async () => {
      asked++;
      return {
        data: {
          items: {
            nh3: {
              unit: "ppm",
              range: { min: 0, low: 0, high: 0.001, max: 0.004 },
            },
          },
        },
      };
    };
    const el = await mount(hass);
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(asked).toBe(1);
    // nh3 0.002 is now above the band from the catalog
    expect(el.shadowRoot.querySelector(".dial-nh3").className).toContain(
      "level-warn",
    );
    const next = { ...hass, states: { ...hass.states } };
    next.states["sensor.reef_ammonia_nh3"] = {
      ...hass.states["sensor.reef_ammonia_nh3"],
      state: "0.01",
    };
    el.hass = next;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector(".dial-nh3").className).toContain(
      "level-bad",
    );
    // The same states again: nothing to redraw
    el.hass = next;
    el._populate_entities();
    await el.updateComplete;
    // Put the built-in band back for the other tests
    const { DEFAULT_RANGES: ranges } =
      await import("../src/base/reef_parameters");
    ranges.nh3 = [0, 0, 0.02, 0.05];
  });

  it("draws gauges without a band, and without values or slide", async () => {
    const hass = make_hass({ model: "Seneye Pond", temp: "unavailable" });
    for (const id of [
      "sensor.reef_slide_days_left",
      "sensor.reef_ammonia_nh3",
    ]) {
      delete hass.entities[id];
    }
    const conf = {
      conf: {
        "Seneye Pond": {
          devices: { acct_100001: { display_style: "gauges" } },
        },
      },
    };
    const el = await mount(hass, conf);
    const root = el.shadowRoot;
    // pH of a pond: no band, a track of Seneye's level, the needle in the middle
    expect(root.querySelector(".dial-ph path.lv-ok")).not.toBeNull();
    expect(root.querySelector(".dial-ph .sn-needle")).not.toBeNull();
    // No temperature: a dash, no needle
    expect(
      root.querySelector(".dial-temperature .sn-label").textContent,
    ).toContain("—");
    expect(root.querySelector(".dial-temperature .sn-needle")).toBeNull();
    // No NH3 entity: its symbol, and a click does nothing
    expect(root.querySelector(".dial-nh3 .sn-label").textContent).toContain(
      "NH",
    );
    root.querySelector(".dial-nh3").click();
    expect(el.slide_days()).toBeNull();
    expect(root.querySelector(".dial-slide .sn-label").textContent).toContain(
      "—",
    );
    const readings = ["temperature", "nh3", "ph", "nh4", "slide"];
    const rings = await mount(make_hass({ slide_days: "unknown" }), {
      conf: { "Seneye Reef": { devices: { acct_100001: { readings } } } },
    });
    expect(rings.shadowRoot.querySelector(".row-slide").textContent).toContain(
      "—",
    );
    const face = await mount(make_hass({ slide_days: "unknown" }));
    expect(face.shadowRoot.querySelector(".dial-slide").className).toContain(
      "level-off",
    );
  });

  it("opens the more-info of the face icons, the slide and the chips", async () => {
    const el = await mount(make_hass({ water: "on" }));
    const opened: string[] = [];
    el.addEventListener("hass-more-info", (e: any) =>
      opened.push(e.detail.entityId),
    );
    const root = el.shadowRoot;
    root.querySelector(".sn-power").click();
    root.querySelector(".sn-cloud").click();
    root.querySelector(".dial-slide").click();
    root.querySelector(".chip-out_of_water").click();
    expect(opened).toEqual([
      "sensor.reef_status",
      "sensor.reef_slide_days_left",
      "binary_sensor.reef_out_of_water",
    ]);
  });

  it("finds renamed pH sensors and leaves the other domains", () => {
    const hass = make_hass();
    hass.entities["sensor.acid"] = { device_id: "dev_sen" };
    hass.states["sensor.acid"] = {
      state: "8",
      attributes: { device_class: "ph" },
    };
    delete hass.entities["sensor.reef_ph"];
    hass.entities["switch.reef_x"] = { device_id: "dev_sen" };
    hass.entities["sensor.reef_mystery"] = { device_id: "dev_sen" };
    const found = resolve_seneye_entities(hass, ["dev_sen"]);
    expect(found.ph).toBe("sensor.acid");
    expect(Object.values(found)).not.toContain("switch.reef_x");
    expect(Object.values(found)).not.toContain("sensor.reef_mystery");
    expect(
      number_state(
        { states: { "sensor.a": { state: "abc" } } } as any,
        "sensor.a",
      ),
    ).toBeNull();
    expect(zones_of("nh4", {}, true)).toBeNull();
  });

  it("is drawn greyed when disabled in Home Assistant", async () => {
    const hass = make_hass();
    hass.devices.dev_sen.disabled_by = "user";
    const el = await mount(hass);
    expect(el.shadowRoot.querySelector(".sn-root.disabled")).not.toBeNull();
    el.isEditorMode = true;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("#display_style")).toBeNull();
  });
});

// ── Water, bands and units (issue #136) ─────────────────────────────────────

describe("Seneye bands", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });
  const option = (options: any) => ({
    conf: { "Seneye Reef": { devices: { acct_100001: options } } },
  });

  it("judges an NH4 given in ppb by a band in ppm", async () => {
    const hass = make_hass();
    hass.states["sensor.reef_ammonium_nh4"] = {
      state: "69.63",
      attributes: { unit_of_measurement: "ppb" },
    };
    const el = await mount(hass);
    const row = el.shadowRoot.querySelector(".row-nh4");
    expect(row.textContent).toContain("69.6 ppb");
    expect(row.querySelector(".sn-dot").className).toContain("lv-ok");
  });

  it("takes the water of its option, else of its aquarium, else its model", async () => {
    const hass = make_hass({ ph: "7.1" });
    expect((await mount(hass)).water()).toBe("marine");
    hass.entities["sensor.volume"] = { platform: "reeftank", device_id: "t" };
    hass.states["sensor.volume"] = {
      state: "300",
      attributes: { water_type: "freshwater", device_ids: ["dev_sen"] },
    };
    const el = await mount(hass);
    expect(el.water()).toBe("freshwater");
    expect(el.shadowRoot.querySelector(".dial-ph").className).toContain(
      "level-ok",
    );
    expect((await mount(hass, option({ water: "marine" }))).water()).toBe(
      "marine",
    );
  });

  it("edits the water and the bounds of each reading", async () => {
    const el: any = await mount(make_hass());
    el.isEditorMode = true;
    let saved: any = null;
    el.addEventListener("config-changed", (e: any) => {
      saved = e.detail.config.conf["Seneye Reef"].devices.acct_100001;
      el.setConfig(e.detail.config);
    });
    el.requestUpdate();
    await el.updateComplete;
    const set = async (sel: string, value: string, pos = 0) => {
      const input = el.shadowRoot.querySelectorAll(sel)[pos];
      input.value = value;
      input.dispatchEvent(new Event("change"));
      el.requestUpdate();
      await el.updateComplete;
    };
    await set("#water", "freshwater");
    expect(saved.water).toBe("freshwater");
    const ph = ".bounds-ph input";
    expect(el.shadowRoot.querySelector(ph).value).toBe("6");
    await set(ph, "7.6", 2);
    expect(saved.ranges.ph).toEqual([6, 6.5, 7.6, 8.2]);
    // A bound moved past the next ones pushes them
    await set(ph, "9", 1);
    expect(saved.ranges.ph).toEqual([6, 9, 9, 9]);
    await set(ph, "", 0);
    expect(saved.ranges.ph).toEqual([6, 9, 9, 9]);
    el.shadowRoot.querySelector(".bounds-ph button").click();
    await el.updateComplete;
    expect(saved.ranges).toEqual({});
    expect(el.shadowRoot.querySelectorAll(ph)[1].value).toBe("6.5");
  });

  it("offers empty bounds for a reading with no band", async () => {
    const hass = make_hass({ model: "Seneye Home" });
    // No unit either
    hass.states["sensor.reef_temperature"].attributes = {};
    const el: any = await mount(hass);
    el.isEditorMode = true;
    let saved: any = null;
    el.addEventListener("config-changed", (e: any) => {
      saved = e.detail.config.conf["Seneye Home"].devices.acct_100001;
    });
    el.requestUpdate();
    await el.updateComplete;
    const input = el.shadowRoot.querySelector(".bounds-temperature input");
    expect(input.value).toBe("");
    input.value = "24";
    input.dispatchEvent(new Event("change"));
    expect(saved.ranges.temperature).toEqual([24, 24, 24, 24]);
  });
});

// ── Order of the readings, gauges beside the monitor (issue #145) ───────────

describe("Seneye readings", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const FULL = "Seneye Reef";
  const options = (values: any) => ({
    conf: { [FULL]: { devices: { acct_100001: values } } },
  });
  const layout = (el: any) => {
    const keys = (selector: string, prefix: string) =>
      [...el.shadowRoot.querySelectorAll(selector)].map((node: any) =>
        [...node.classList]
          .find((name: any) => name.startsWith(prefix))
          .slice(prefix.length),
      );
    return {
      face: keys(".sn-pic .sn-dial", "dial-"),
      list: keys(".sn-panel .sn-row", "row-"),
      gauges: keys(".sn-cell", "cell-"),
    };
  };

  it("keeps the known readings, once each", () => {
    expect(shown_readings(undefined)).toHaveLength(10);
    expect(shown_readings(["o2", "x", "ph", "o2"])).toEqual(["o2", "ph"]);
    expect(shown_readings([])).toEqual([]);
  });

  it("shortens the values for the middle of a gauge", () => {
    expect(short_value("lux", 722)).toBe("722");
    expect(short_value("lux", 999.7)).toBe("1.0k");
    expect(short_value("kelvin", 11333)).toBe("11.3k");
    expect(short_value("nh4", 0.083, "ppm")).toBe(".083");
    expect(short_value("nh4", 1.234, "ppm")).toBe("1.23");
    expect(short_value("nh4", 9.64, "ppb")).toBe("9.6");
    expect(short_value("nh4", 69.63, "ppb")).toBe("70");
    expect(short_value("o2", 7.72)).toBe("7.7");
  });

  it("puts the first four on the monitor, the others beside it", async () => {
    expect(layout(await mount(make_hass()))).toEqual({
      face: ["temperature", "nh3", "ph", "slide"],
      list: ["nh4", "o2", "par"],
      gauges: [],
    });
    // Lux is not there: the next one takes its place; NH3 is hidden
    const readings = ["par", "lux", "o2", "ph", "slide", "temperature"];
    const el = await mount(make_hass(), options({ readings }));
    expect(layout(el)).toEqual({
      face: ["par", "o2", "ph", "slide"],
      list: ["temperature"],
      gauges: [],
    });
    expect(
      el.shadowRoot.querySelector(".row-temperature").textContent,
    ).toContain("25.6 °C");
    expect(layout(await mount(make_hass(), options({ readings: [] })))).toEqual(
      { face: [], list: [], gauges: [] },
    );
  });

  it("draws the readings beside the monitor as gauges", async () => {
    const hass = make_hass();
    const el = await mount(
      hass,
      options({ side_style: "gauges", ranges: { par: [0, 100, 200, 240] } }),
    );
    expect(layout(el)).toMatchObject({
      list: [],
      gauges: ["nh4", "o2", "par"],
    });
    const root = el.shadowRoot;
    // Out of its band, but the light goes out every night: no blinking
    const par = root.querySelector(".dial-par");
    expect(par.classList.contains("level-bad")).toBe(true);
    expect(par.classList.contains("blink-slow")).toBe(false);
    expect(root.querySelector(".cell-par").textContent).toContain("µmol/s·m²");
    expect(root.querySelector(".cell-par .sn-mark")).toBeNull();
    let opened = "";
    el.addEventListener("hass-more-info", (e: any) => {
      opened = e.detail.entityId;
    });
    par.click();
    expect(opened).toBe("sensor.reef_par");
    // Neither icons nor units
    const bare = await mount(
      hass,
      options({ side_style: "gauges", show_icons: false, show_units: false }),
    );
    const cell = bare.shadowRoot.querySelector(".cell-par");
    expect(cell.querySelector(".sn-name ha-icon")).toBeNull();
    expect(cell.textContent).not.toContain("µmol");
  });

  it("shows or hides the icons and units of the rings and list", async () => {
    const shown = async (values: any) => {
      const root = (await mount(make_hass(), options(values))).shadowRoot;
      const text = (selector: string) =>
        root.querySelector(selector)?.textContent.replace(/\s+/g, "");
      return {
        temperature: text(".dial-temperature .sn-mark"),
        inside: text(".dial-temperature > .sn-label"),
        icon: !!root.querySelector(
          ".dial-temperature > ha-icon:not(.sn-trend)",
        ),
        ph: text(".dial-ph .sn-mark"),
        slide: text(".dial-slide .sn-mark"),
        row_icon: !!root.querySelector(".row-par ha-icon"),
        row: text(".row-par .sn-value"),
      };
    };
    const all = await shown({});
    expect(all).toMatchObject({
      temperature: "25.6°C",
      inside: undefined,
      icon: true,
      slide: "21d",
      row_icon: true,
      row: "250µmol/s·m²",
    });
    expect(await shown({ show_units: false })).toEqual({
      ...all,
      temperature: "25.6",
      slide: "21",
      row: "250",
    });
    expect(await shown({ show_icons: false })).toEqual({
      ...all,
      temperature: "°C",
      inside: "25.6",
      icon: false,
      ph: "pH",
      slide: undefined,
      row_icon: false,
    });
  });

  it("draws a value without bounds on a plain track", async () => {
    const hass = make_hass();
    const conf = options({
      display_style: "gauges",
      readings: ["par", "nh4", "o2"],
    });
    const el = await mount(hass, conf);
    const par = el.shadowRoot.querySelector(".dial-par");
    expect(par.classList.contains("level-none")).toBe(true);
    expect(par.querySelector(".sn-needle")).toBeNull();
    expect(par.querySelector(".sn-label").textContent.trim()).toBe("250");
    // The unit is cut to what the face has room for
    expect(par.querySelector(".sn-unit").textContent).toBe("µmol");
    hass.states["sensor.reef_par"].state = "unknown";
    hass.states["sensor.reef_oxygen_o2"] = { state: "unknown", attributes: {} };
    const off = (await mount(hass, conf)).shadowRoot;
    expect(off.querySelector(".dial-par").classList).toContain("level-off");
    expect(off.querySelector(".dial-par .sn-label").textContent.trim()).toBe(
      "—",
    );
    expect(off.querySelector(".dial-o2 .sn-label").textContent.trim()).toBe(
      "O2",
    );
  });

  it("orders, hides and resets the readings in the editor", async () => {
    const el: any = await mount(make_hass(), options({}));
    el.isEditorMode = true;
    let saved: any = null;
    el.addEventListener("config-changed", (e: any) => {
      saved = e.detail.config.conf[FULL].devices.acct_100001;
      el.setConfig(e.detail.config);
    });
    const refresh = async () => {
      el.requestUpdate();
      await el.updateComplete;
    };
    const click = async (selector: string) => {
      el.shadowRoot.querySelector(selector).click();
      await refresh();
    };
    await refresh();
    expect(el.shadowRoot.querySelector(".reading-lux")).toBeNull();
    expect(el.shadowRoot.querySelector(".reset")).toBeNull();
    await click(".reading-nh4 .up");
    // Lux, colour temperature and light, not there, are kept at the end
    const absent = ["lux", "kelvin", "light"];
    expect(saved.readings).toEqual(
      ["temperature", "nh3", "ph", "nh4", "slide", "o2", "par"].concat(absent),
    );
    await click(".reading-temperature .down");
    expect(saved.readings.slice(0, 2)).toEqual(["nh3", "temperature"]);
    await click(".reading-nh3 input");
    expect(saved.readings).not.toContain("nh3");
    // Four on the monitor, two beside it, NH3 hidden
    const places = [...el.shadowRoot.querySelectorAll(".sn-place")].map(
      (place: any) => place.textContent.trim(),
    );
    expect(places).toEqual([
      ...Array(4).fill("On the monitor"),
      "Beside it",
      "Beside it",
    ]);
    await click(".reading-nh3 input");
    expect(saved.readings.slice(-4)).toEqual(["nh3", ...absent]);
    await click(".reset");
    expect(saved.readings).toBeUndefined();
    const side = el.shadowRoot.querySelector("#side_style");
    side.value = "gauges";
    side.dispatchEvent(new Event("change"));
    await refresh();
    expect(saved.side_style).toBe("gauges");
    // PAR has no usual bounds: they are typed in
    expect(el.shadowRoot.querySelector(".bounds-par input").value).toBe("");
  });

  // Last: a custom element cannot be undefined again
  it("drags the readings with ha-sortable when it is loaded", async () => {
    customElements.define("ha-sortable", class extends HTMLElement {});
    const el: any = await mount(make_hass(), options({}));
    el.isEditorMode = true;
    let saved: any = null;
    el.addEventListener("config-changed", (e: any) => {
      saved = e.detail.config.conf[FULL].devices.acct_100001;
    });
    el.requestUpdate();
    await el.updateComplete;
    expect(el.shadowRoot.querySelectorAll(".sn-reading .handle")).toHaveLength(
      7,
    );
    expect(el.shadowRoot.querySelector(".move")).toBeNull();
    el.shadowRoot
      .querySelector("ha-sortable")
      .dispatchEvent(
        new CustomEvent("item-moved", { detail: { oldIndex: 6, newIndex: 0 } }),
      );
    expect(saved.readings.slice(0, 3)).toEqual(["par", "temperature", "nh3"]);
  });
});
