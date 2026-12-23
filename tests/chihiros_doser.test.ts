// Tests for the Chihiros dosing pump views (chihiros integration + reeftank)
// Covers: src/devices/chihiros/doser/*, the chihiros entries of
// utils/constants.ts and utils/common.ts

import { afterEach, describe, expect, it, vi } from "vitest";

import "../src/devices/index";
import {
  CHIHIROS_HEAD_ALIASES,
  ChihirosDoser,
  ChihirosDoser2,
  ChihirosDoser4,
  ChihirosNeedsReeftank,
} from "../src/devices/chihiros/doser/chihiros_doser";
import { ChihirosHead } from "../src/devices/chihiros/doser/chihiros_head";
import {
  CHIHIROS2,
  CHIHIROS4,
  chihiros_config,
  config2,
  config4,
} from "../src/devices/chihiros/doser/chihiros.mapping";
import { dialogs_chihiros } from "../src/devices/chihiros/doser/chihiros.dialogs";
import { AMEvoHead } from "../src/devices/aquamedic/evodoser/evo_head";
import DeviceList, {
  domain_of,
  resolve_device_model,
} from "../src/utils/common";
import { RSDevice } from "../src/devices/device";
import {
  CHIHIROS_DOSER2_MODEL,
  CHIHIROS_DOSER4_MODEL,
  KNOWN_DEVICE_DOMAINS,
} from "../src/utils/constants";
import {
  REEFTANK_HACS_URL,
  REEFTANK_INTEGRATION_URL,
  REEFTANK_SETUP_URL,
} from "../src/utils/constants";

// --- Fixtures ---------------------------------------------------------------

interface Opts {
  heads?: number;
  map?: boolean;
  schedule?: string[];
  type?: string;
  days?: number[];
  liquid?: (string | null)[];
  /** Head 1 programmed in the app: its doses "seen" over a day, or not yet. */
  app?: "seen" | "new";
}

/** The program reeftank gives for a head, by type. */
function program(type: string, days?: number[]): Record<string, any> {
  const all = days ?? [1, 2, 3, 4, 5, 6, 7];
  switch (type) {
    case "single":
      return { type, dd: 12, time: 1200, days: all };
    case "hourly":
      return { type, dd: 12, min: 15, days: all };
    case "timer":
      return {
        type,
        dd: 5,
        intervals: [
          { st: 480, volume: 2 },
          { st: 1290, volume: 3 },
        ],
        days: all,
      };
    case "custom":
      return {
        type,
        dd: 12,
        intervals: [{ st: 0, end: 120, nd: 2 }],
        days: all,
      };
    default:
      return { type: null, dd: 0, days: all };
  }
}

const PUMP = {
  id: "pump",
  name: "DYDOSE4",
  manufacturer: "Chihiros",
  model: "Dosing Pump",
  identifiers: [],
  connections: [["bluetooth", "AA:BB:CC:DD:EE:01"]],
  disabled_by: null,
  primary_config_entry: "cfg",
};

/** A hass holding one Chihiros pump, as its integration and reeftank leave it. */
function makeHass(opts: Opts = {}) {
  const heads = opts.heads ?? 4;
  const states: Record<string, any> = {};
  const entities: Record<string, any> = {};
  const map: Record<string, Record<string, string>> = {};
  const add = (
    platform: string,
    domain: string,
    key: string,
    state: string,
    attributes: Record<string, any> = {},
    head = 0,
    slot = 0,
  ) => {
    const entity_id = `${domain}.p_${head}_${key}${slot ? "_" + slot : ""}`;
    states[entity_id] = { entity_id, state, attributes };
    entities[entity_id] = {
      entity_id,
      device_id: "pump",
      platform,
      translation_key: key,
    };
    if (platform === "chihiros" && head) {
      (map[String(head)] ??= {})[slot ? `${key}_${slot}` : key] = entity_id;
    }
    return entity_id;
  };
  const calibrate = add("chihiros", "button", "calibrate_pump", "unknown");
  for (let h = 1; h <= heads; h++) {
    add(
      "chihiros",
      "switch",
      "pump_schedule",
      opts.schedule?.[h - 1] ?? "on",
      {},
      h,
    );
    add("chihiros", "number", "pump_daily_dose", "12", {}, h);
    add("chihiros", "sensor", "pump_dosed_today", "4", {}, h);
    add("chihiros", "button", "pump_dose", "unknown", {}, h);
    add("chihiros", "number", "pump_container_size", "500", {}, h);
    add("chihiros", "number", "pump_container_remaining", "250", {}, h);
    add("chihiros", "sensor", "pump_container_lasts", "20", {}, h);
    const liquid =
      opts.liquid?.[h - 1] === undefined ? "KH" + h : opts.liquid[h - 1];
    add(
      "reeftank",
      "select",
      "doser_supplement",
      liquid ? "Brand - " + liquid : "none",
      {
        channel: h,
        options: ["none", "Brand - " + liquid],
        supplement: liquid
          ? {
              uid: "chihiros-kh" + h,
              name: liquid,
              short_name: liquid,
              brand_name: "",
              is_name_editable: true,
            }
          : { uid: "null", short_name: String(h) },
      },
      h,
    );
    const kind = opts.type ?? "single";
    add(
      "reeftank",
      "sensor",
      "doser_schedule",
      kind,
      {
        channel: h,
        integration: "themicdiet",
        schedule: program(kind, opts.days),
        capabilities: {
          types: ["single", "hourly", "timer", "custom"],
          timer_max: 4,
          custom_max: 2,
          min_dose: 0.2,
        },
      },
      h,
    );
    add("reeftank", "select", "regulation_mode", "off", { channel: h }, h);
  }
  if (opts.app) {
    // Programmed in the vendor's app: no program saved from Home Assistant
    states["switch.p_1_pump_schedule"].state = "off";
    states["number.p_1_pump_daily_dose"].state = "1";
    states["sensor.p_1_pump_container_lasts"].state = "unknown";
    const sensor = states["sensor.p_1_doser_schedule"];
    sensor.state = "external";
    sensor.attributes.schedule = program("none");
    sensor.attributes.external = true;
    sensor.attributes.observed = opts.app === "seen" ? program("timer") : null;
    add(
      "reeftank",
      "sensor",
      "doser_daily_dose",
      opts.app === "seen" ? "5" : "unknown",
      { channel: 1, estimated: true, unit_of_measurement: "mL" },
      1,
    );
  }
  // reeftank's own entity of a head the view does not have
  add("reeftank", "select", "regulation_mode", "off", { channel: 9 }, 9);
  // An entity of another device, and one of reeftank without channel
  states["sensor.other"] = {
    entity_id: "sensor.other",
    state: "1",
    attributes: {},
  };
  entities["sensor.other"] = {
    entity_id: "sensor.other",
    device_id: "x",
    translation_key: "doser_heads",
  };
  if (opts.map ?? true) {
    states["sensor.p_heads"] = {
      entity_id: "sensor.p_heads",
      state: String(heads),
      attributes: {
        heads: { ...map, 7: { pump_dose: "button.unknown" } },
        common: { calibrate_pump: calibrate, gone: "button.gone" },
      },
    };
    entities["sensor.p_heads"] = {
      entity_id: "sensor.p_heads",
      device_id: "pump",
      platform: "reeftank",
      translation_key: "doser_heads",
    };
  }
  return {
    states,
    entities,
    devices: { pump: PUMP },
    config: { time_zone: "UTC" },
    callService: vi.fn(),
    formatEntityState: (s: any) => s.state,
  } as any;
}

function makeDevice(opts: Opts = {}): any {
  const heads = opts.heads ?? 4;
  const tag =
    heads === 2 ? "chihiros-chihirosdoser2" : "chihiros-chihirosdoser4";
  const device: any = new (customElements.get(tag) as any)();
  device.device = { name: "DYDOSE4", elements: [PUMP] };
  device.setConfig(null);
  device.hass = makeHass(opts);
  device._populate_entities();
  return device;
}

function makeDeviceShown(): any {
  const device = makeDevice({ heads: 2 });
  document.body.appendChild(device);
  device.render();
  return device;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// --- Mapping ----------------------------------------------------------------

describe("chihiros mapping", () => {
  it("builds the EVO layout with the Chihiros heads", () => {
    expect(config4.heads_nb).toBe(4);
    expect(config2.heads_nb).toBe(2);
    expect(config4.model).toBe(CHIHIROS_DOSER4_MODEL);
    expect(config2.model).toBe(CHIHIROS_DOSER2_MODEL);
    expect(config4.elements.power).toBeUndefined();
    expect(config4.elements.faults).toBeUndefined();
    expect(config4.elements.maintenance_tasks).toBeDefined();
    expect(config4.heads.common.elements.manual_dose.tap_action.data.type).toBe(
      "manual_dose",
    );
    expect(config4.heads.head_1.elements.manual_run).toBeUndefined();
    expect(config4.heads.head_1.elements.manual_dose.css.width).toMatch(/%$/);
    expect(config2.background_img).toBe(CHIHIROS2.image);
    expect(chihiros_config({ ...CHIHIROS4, heads: [] }).heads_nb).toBe(0);
  });
});

// --- Detection --------------------------------------------------------------

describe("chihiros detection", () => {
  it("knows the pumps by their manufacturer and model", () => {
    expect(KNOWN_DEVICE_DOMAINS.chihiros.tag_prefix).toBe("chihiros");
    expect(domain_of([], PUMP)).toBe("chihiros");
    // A lamp of the same integration is not ours
    expect(domain_of([], { manufacturer: "Chihiros", model: "WRGB II" })).toBe(
      undefined,
    );
  });

  it("picks the view from the heads reeftank counts", () => {
    const device = { name: "DYDOSE4", elements: [PUMP] } as any;
    expect(
      resolve_device_model(makeHass(), device, "chihiros", "Dosing Pump"),
    ).toBe(CHIHIROS_DOSER4_MODEL);
    expect(
      resolve_device_model(
        makeHass({ heads: 2 }),
        device,
        "chihiros",
        "Dosing Pump",
      ),
    ).toBe(CHIHIROS_DOSER2_MODEL);
    expect(
      resolve_device_model(
        makeHass({ heads: 8 }),
        device,
        "chihiros",
        "Dosing Pump",
      ),
    ).toBe(CHIHIROS_DOSER4_MODEL);
    // Without reeftank: the raw model, whose view says it is needed
    expect(
      resolve_device_model(
        makeHass({ map: false }),
        device,
        "chihiros",
        "Dosing Pump",
      ),
    ).toBe("Dosing Pump");
    expect(RSDevice.tag_for_model("chihiros", "Dosing Pump")).toBe(
      "chihiros-dosingpump",
    );
  });

  it("lists the pump, keyed by its Bluetooth address", () => {
    const list = new DeviceList(makeHass());
    expect(list.main_devices).toEqual([
      { value: "pump", text: "DYDOSE4", uid: "AA:BB:CC:DD:EE:01" },
    ]);
  });
});

// --- Device -----------------------------------------------------------------

describe("ChihirosDoser", () => {
  it("is registered for both views, the head and the fallback", () => {
    expect(customElements.get("chihiros-chihirosdoser4")).toBe(ChihirosDoser4);
    expect(customElements.get("chihiros-chihirosdoser2")).toBe(ChihirosDoser2);
    expect(customElements.get("chihiros-dosingpump")).toBe(
      ChihirosNeedsReeftank,
    );
    expect(customElements.get("chihiros-dose-head")).toBe(ChihirosHead);
    expect(new ChihirosHead()).toBeInstanceOf(AMEvoHead);
    expect(ChihirosDoser.styles).toBeDefined();
    expect((new ChihirosDoser2() as any).initial_config).toBe(config2);
    expect(dialogs_chihiros.head_configuration).toBeDefined();
    expect(dialogs_chihiros.regulation_assisted).toBeDefined();
    // The manual dose button says when the pump got the order
    const rows = (dialogs_chihiros.manual_dose.content[1] as any).conf.entities;
    expect(rows[1]).toMatchObject({
      entity: "manual_dose",
      press_message: "${i18n._('chihiros_manual_dose_sent')}",
    });
  });

  it("files the entities on their head, by their ReefDose names too", () => {
    const device = makeDevice();
    const head = device._heads[3].entities;
    for (const [key, aliases] of Object.entries(CHIHIROS_HEAD_ALIASES)) {
      // Not on an older reeftank: the number of the pump is used
      if (key === "doser_daily_dose") continue;
      expect(head[key]?.entity_id).toContain(key);
      for (const alias of aliases) {
        expect(head[alias]).toBe(head[key]);
      }
    }
    expect(head.doser_schedule.entity_id).toBe("sensor.p_3_doser_schedule");
    expect(head.regulation_mode.entity_id).toBe("select.p_3_regulation_mode");
    expect(device.entities.calibrate_pump.entity_id).toBe(
      "button.p_0_calibrate_pump",
    );
    expect(device.entities.gone).toBeUndefined();
    expect(device.entities.doser_heads.entity_id).toBe("sensor.p_heads");
    expect(device.is_on()).toBe(true);
    // Filled in place, the heads kept
    const heads = device._heads;
    device._populate_entities();
    expect(device._heads).toBe(heads);
  });

  it("stays empty and off without reeftank's map", () => {
    const device = makeDevice({ map: false });
    expect(device._heads[1].entities).toEqual({});
    expect(device.is_on()).toBe(false);
    expect(device.dosing_queue_slots()).toEqual([]);
    const bare: any = new ChihirosDoser4();
    bare.setConfig(null);
    expect(bare.doser_map()).toBeNull();
    bare._file_on_head(9, "x", {});
    // The map sensor without a state yet
    const hass = makeHass();
    delete hass.states["sensor.p_heads"];
    const late: any = new ChihirosDoser4();
    late.device = { name: "DYDOSE4", elements: [PUMP] };
    late.setConfig(null);
    late.hass = hass;
    expect(late.doser_map()).toBeNull();
  });

  it("lists the doses still to come today, soonest first", () => {
    vi.useFakeTimers();
    // A Tuesday
    vi.setSystemTime(new Date("2026-12-08T12:00:00Z"));
    const single = makeDevice({
      heads: 2,
      schedule: ["on", "off"],
      liquid: [null, "Ca"],
    });
    // Head 1 has no supplement (drawn empty), head 2 does not run
    expect(single.dosing_queue_slots()).toEqual([]);
    const named = makeDevice({
      heads: 2,
      schedule: ["on", "off"],
      liquid: ["Ca", null],
    });
    expect(named.dosing_queue_slots()).toEqual([
      { head: "Ca", volume: 12, time: 1200 * 60 },
    ]);
    // Deleting the supplement takes its doses out of the queue
    named._hass.states["select.p_1_doser_supplement"].attributes.supplement = {
      uid: "null",
      short_name: "1",
    };
    expect(named.dosing_queue_slots()).toEqual([]);
    // A supplement without short name: the number of the head
    named._hass.states["select.p_1_doser_supplement"].attributes.supplement = {
      uid: "x",
    };
    expect(named.dosing_queue_slots()).toEqual([
      { head: "1", volume: 12, time: 1200 * 60 },
    ]);
    const timer = makeDevice({ heads: 2, type: "timer" });
    expect(timer.dosing_queue_slots()).toEqual([
      { head: "KH1", volume: 3, time: 1290 * 60 },
      { head: "KH2", volume: 3, time: 1290 * 60 },
    ]);
    const hourly = makeDevice({
      heads: 2,
      type: "hourly",
      schedule: ["on", "off"],
    });
    const slots = hourly.dosing_queue_slots();
    expect(slots).toHaveLength(12);
    expect(slots[0]).toEqual({
      head: "KH1",
      volume: 0.5,
      time: (12 * 60 + 15) * 60,
    });
    // A custom program already past; no program, nothing
    expect(
      makeDevice({ heads: 2, type: "custom" }).dosing_queue_slots(),
    ).toEqual([]);
    expect(makeDevice({ heads: 2, type: "none" }).dosing_queue_slots()).toEqual(
      [],
    );
    // Not a dosing day
    expect(makeDevice({ heads: 2, days: [1, 3] }).dosing_queue_slots()).toEqual(
      [],
    );
  });

  it("reads programs with missing values as zero", () => {
    const device = makeDevice({ heads: 2 });
    const hass = device._hass;
    const id = "sensor.p_1_doser_schedule";
    hass.states[id].attributes.schedule = { type: "single" };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([
      { volume: 0, time: 0 },
    ]);
    hass.states[id].attributes.schedule = { type: "hourly" };
    expect(device.head_slots(device._heads[1].entities, 2)[1]).toEqual({
      volume: 0,
      time: 60,
    });
    hass.states[id].attributes.schedule = { type: "timer", intervals: [{}] };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([
      { volume: 0, time: 0 },
    ]);
    hass.states[id].attributes.schedule = { type: "timer" };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([]);
    hass.states[id].attributes.schedule = { type: "unknown" };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([]);
    hass.states[id].attributes.schedule = { type: "custom" };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([]);
    hass.states[id].attributes.schedule = {
      type: "custom",
      intervals: [{}, { st: 600, end: 500, nd: 2 }],
    };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([]);
  });

  it("spreads a custom program over the doses of its windows", () => {
    const device = makeDevice({ heads: 2 });
    const id = "sensor.p_1_doser_schedule";
    device._hass.states[id].attributes.schedule = {
      type: "custom",
      dd: 6,
      intervals: [
        { st: 1200, end: 1320, nd: 3 },
        { st: 480, end: 600, nd: 1 },
        { st: 900, end: 1000, nd: 2 },
      ],
      days: [1, 2, 3, 4, 5, 6, 7],
    };
    expect(device.head_slots(device._heads[1].entities, 2)).toEqual([
      { volume: 1, time: 480 },
      { volume: 1, time: 900 },
      { volume: 1, time: 1000 },
      { volume: 1, time: 1200 },
      { volume: 1, time: 1260 },
      { volume: 1, time: 1320 },
    ]);
    expect(device.head_slots({}, 2)).toEqual([]);
  });

  it("shows a program set in the vendor's app for what it is (#135)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-23T12:00:00Z"));
    const text = (head: any, name: string) =>
      [...head.shadowRoot.querySelectorAll("*")].find(
        (e: any) => e.conf?.name === name,
      ) as any;
    // Not a whole day yet: what is dosed, no made-up target
    const device = makeDevice({ heads: 2, app: "new", type: "timer" });
    document.body.appendChild(device);
    await device.updateComplete;
    const head = device._heads[1].dose_head as any;
    await head.updateComplete;
    expect(head.is_on()).toBe(true);
    expect(head.entities.daily_dose.entity_id).toBe(
      "sensor.p_1_doser_daily_dose",
    );
    const label = text(head, "auto_dosed_today");
    await label.updateComplete;
    expect(label.shadowRoot.textContent).toContain("4");
    expect(label.shadowRoot.textContent).not.toContain("/");
    const lasts = text(head, "container_volume");
    await lasts.updateComplete;
    expect(lasts.shadowRoot.textContent).not.toContain("unknown");
    expect(head.schedule_editor().schedule).toBeNull();
    expect(
      device.dosing_queue_slots().every((slot: any) => slot.head === "KH2"),
    ).toBe(true);
    // The estimate feeds the editor and the queue
    const seen = makeDevice({ heads: 2, app: "seen" });
    document.body.appendChild(seen);
    await seen.updateComplete;
    const editor = seen._heads[1].dose_head.schedule_editor();
    expect(editor.schedule).toMatchObject({ type: "timer", dd: 5 });
    expect(editor.daily_dose).toBe(5);
    expect(
      seen.dosing_queue_slots().filter((slot: any) => slot.head === "KH1"),
    ).toEqual([{ head: "KH1", volume: 3, time: 1290 * 60 }]);
    // Said in the dialog of the head, only then
    const note: any = dialogs_chihiros.head_configuration.content.find(
      (item: any) => item.value?.includes("chihiros_external_text"),
    );
    const hidden = (on: any) =>
      on._heads[1].dose_head.evaluate_condition(note.disabled_if, {});
    expect(hidden(seen)).toBe(false);
    expect(hidden(makeDeviceShown())).toBe(true);
  });

  it("edits the program of a head through reeftank", async () => {
    const device = makeDevice({ heads: 2, type: "hourly" });
    document.body.appendChild(device);
    await device.updateComplete;
    const head = device._heads[1].dose_head as ChihirosHead;
    expect(head.pump_device_id()).toBe("pump");
    const editor = head.schedule_editor()!;
    expect(editor.types).toEqual(["single", "hourly", "timer", "custom"]);
    expect(editor.schedule?.min).toBe(15);
    expect(editor.minutes).toContain("15");
    expect(editor.daily_dose).toBe(12);
    expect(editor.hourly_min_dd).toBeCloseTo(4.8);
    await editor.save(device._hass, { type: "single", dd: 3, time: 60 });
    expect(device._hass.callService).toHaveBeenCalledWith(
      "reeftank",
      "doser_schedule",
      {
        device_id: "pump",
        head: 1,
        schedule: { type: "single", dd: 3, time: 60 },
      },
    );
    // A minute out of the list is offered too
    device._hass.states["sensor.p_1_doser_schedule"].attributes.schedule.min =
      7;
    expect(head.schedule_editor()!.minutes).toContain("7");
    // No program yet, no capabilities: the defaults
    device._hass.states["sensor.p_1_doser_schedule"].attributes = {};
    const bare = head.schedule_editor()!;
    expect(bare.schedule).toBeNull();
    expect(bare.daily_dose).toBe(0);
    expect(bare.types).toEqual(["single", "timer"]);
    expect([bare.timer_max, bare.custom_max]).toEqual([4, 1]);
    // Without the sensor
    delete device._hass.states["sensor.p_1_doser_schedule"];
    expect(head.schedule_editor()).toBeNull();
    const lone = new ChihirosHead() as any;
    expect(lone.pump_device_id()).toBeUndefined();
  });

  it("renders its heads", async () => {
    const device = makeDevice({ heads: 2 });
    document.body.appendChild(device);
    await device.updateComplete;
    expect(device._heads[1].dose_head).toBeInstanceOf(ChihirosHead);
  });
});

describe("ChihirosNeedsReeftank", () => {
  const render = async (components?: string[]) => {
    const device: any = new ChihirosNeedsReeftank();
    device.device = { name: "DYDOSE4", elements: [PUMP] };
    device.setConfig(null);
    const hass = makeHass({ map: false });
    if (components) hass.config.components = components;
    device.hass = hass;
    document.body.appendChild(device);
    await device.updateComplete;
    return device.shadowRoot as ShadowRoot;
  };

  it("offers to install and set up reeftank when it is not loaded", async () => {
    const root = await render();
    expect(root.innerHTML).toContain("disabled_in_ha");
    const links = [...root.querySelectorAll("a.reeftank_link")].map((a) =>
      a.getAttribute("href"),
    );
    expect(links).toEqual([REEFTANK_HACS_URL, REEFTANK_SETUP_URL]);
    expect(root.querySelector("a.primary")?.getAttribute("href")).toBe(
      REEFTANK_HACS_URL,
    );
  });

  it("opens reeftank when it is loaded but has not mapped the pump", async () => {
    const root = await render(["chihiros", "reeftank"]);
    const links = [...root.querySelectorAll("a.reeftank_link")].map((a) =>
      a.getAttribute("href"),
    );
    expect(links).toEqual([REEFTANK_INTEGRATION_URL]);
  });
});
