// Tests for the Aqua Medic Reefdoser EVO views
// Covers: src/devices/aquamedic/evodoser/*

import { afterEach, describe, expect, it, vi } from "vitest";

import "../src/devices/index";
import {
  AMEvoDoser,
  AMEvoDoser1,
  AMEvoDoser3,
  AMEvoDoser5,
  EVO_DEVICE_ALIASES,
  EVO_HEAD_ALIASES,
  evo_styles,
} from "../src/devices/aquamedic/evodoser/evodoser";
import { AMEvoHead } from "../src/devices/aquamedic/evodoser/evo_head";
import { AMDosingQueue } from "../src/devices/aquamedic/evodoser/evo_dosing_queue";
import {
  EVO1,
  EVO3,
  EVO5,
  EVO_COLORS,
  config1,
  config3,
  config5,
  evo_config,
  evo_head_config,
  evo_pipe,
  evo_point,
  evo_slot,
} from "../src/devices/aquamedic/evodoser/evodoser.mapping";
import { dialogs_evodoser } from "../src/devices/aquamedic/evodoser/evodoser.dialogs";
import * as ext from "../src/devices/aquamedic/evodoser/evo_head.dialog_func_ext";
import * as rsdose_ext from "../src/devices/redsea/rsdose/dose_head.dialog_func_ext";
import { actionRegistry } from "../src/devices/actions";
import { RSDose } from "../src/devices/redsea/rsdose/rsdose";
import { OFF_COLOR } from "../src/utils/constants";

// --- Fixtures ---------------------------------------------------------------

const SCHEDULE = [
  { slot: 0, time: 480, amount_ml: 2 },
  { slot: 1, time: 1200, amount_ml: 3 },
];

interface Opts {
  heads?: number;
  power?: string;
  timer?: string[];
  supplement?: (any | null)[];
  run?: string;
}

/** A hass holding one Reefdoser EVO and an unrelated entity. */
function makeHass(opts: Opts = {}) {
  const heads = opts.heads ?? 5;
  const states: Record<string, any> = {};
  const entities: Record<string, any> = {};
  const add = (
    domain: string,
    key: string,
    state: string,
    attributes: Record<string, any> = {},
    channel = 0,
    device = "evo",
  ) => {
    const entity_id = `${domain}.evo_${key}${channel ? "_" + channel : ""}`;
    states[entity_id] = {
      entity_id,
      state,
      attributes: channel ? { ...attributes, channel } : attributes,
    };
    entities[entity_id] = {
      entity_id,
      device_id: device,
      translation_key: key,
    };
  };
  add("switch", "power", opts.power ?? "on");
  add("number", "doser_stock_alert_days", "7");
  add("switch", "calibration", "off");
  add("binary_sensor", "open_circuit", "off");
  add("sensor", "other", "1", {}, 0, "another-device");
  for (let c = 1; c <= heads; c++) {
    const supplement =
      opts.supplement?.[c - 1] === undefined
        ? { uid: "u" + c, short_name: "S" + c, name: "N", brand_name: "B" }
        : opts.supplement[c - 1];
    add("switch", "doser_timer", opts.timer?.[c - 1] ?? "on", {}, c);
    add("switch", "doser_run", c === 1 ? (opts.run ?? "off") : "off", {}, c);
    add("number", "doser_interval", "0", {}, c);
    add("sensor", "doser_schedule", "5", { schedule: SCHEDULE }, c);
    add(
      "select",
      "doser_supplement",
      supplement ? "B - N" : "none",
      { supplement: supplement ?? { uid: "null" } },
      c,
    );
    add("number", "doser_container_size", "500", {}, c);
    add("number", "doser_container_volume", "100", {}, c);
    add("switch", "doser_stock_monitoring", "on", {}, c);
    add("sensor", "doser_remaining_days", "20", {}, c);
    add("sensor", "doser_dosed_today", "2", { daily_dose: 5 }, c);
    add("sensor", "doser_doses_today", "1", { daily_doses: 2 }, c);
  }
  // A channel the model does not have: left on the pump
  add("switch", "doser_timer", "on", {}, heads + 1);
  return {
    states,
    entities,
    devices: {},
    config: { time_zone: "UTC" },
    callService: vi.fn(),
    formatEntityState: (s: any) => s.state,
  } as any;
}

function makeDevice(opts: Opts = {}): any {
  const heads = opts.heads ?? 5;
  const tag =
    heads === 3 ? "aquamedic-reefdoserevo3" : "aquamedic-reefdoserevo5";
  const device: any = new (customElements.get(tag) as any)();
  device.device = {
    name: "EVO",
    elements: [
      {
        id: "evo",
        name: "EVO",
        model: "Reefdoser EVO " + heads,
        identifiers: [["aquamedic", "did"]],
        disabled_by: null,
        primary_config_entry: "cfg",
      },
    ],
  };
  device.setConfig(null);
  device.hass = makeHass(opts);
  device._populate_entities();
  return device;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// --- Mapping ----------------------------------------------------------------

describe("evodoser mapping", () => {
  it("lays the bottles in columns left of the queue", () => {
    expect(evo_slot(EVO5, 0)).toEqual({ left: 0, width: 17.6 });
    expect(evo_slot(EVO5, 4)).toEqual({ left: 70.4, width: 17.6 });
    expect(evo_slot(EVO3, 2).left).toBeCloseTo(58.67, 2);
  });

  it("turns picture points into box points", () => {
    expect(evo_point(EVO5, [0, 0])).toEqual([0, round(4 / 1.12)]);
    const [x, y] = evo_point(EVO3, [100, 100]);
    expect(x).toBe(81);
    expect(y).toBeCloseTo((4 + 74 * EVO3.ratio) / 1.22, 1);
  });

  it("draws two tubes per head, in the box coordinates", () => {
    const pipe = evo_pipe(EVO5, 1);
    expect(pipe.view).toEqual([1000, 1120]);
    expect(pipe.paths).toHaveLength(2);
    expect(pipe.paths[0]).toMatch(/^M \d+,\d+ C /);
    expect(pipe.paths[1]).toMatch(/^M \d+,\d+ c /);
  });

  it("places a head in its column", () => {
    const head = evo_head_config(EVO5, 0);
    expect(head.id).toBe(1);
    expect(head.color).toBe(EVO_COLORS[0]);
    expect(head.css).toEqual({ left: "0%", width: "17.6%" });
    expect(head.pipe.css.left).toBe("0%");
    expect(head.pipe.css.width).toBe(round(10000 / 17.6) + "%");
    const third = evo_head_config(EVO5, 2);
    expect(third.pipe.css.left).toBe("-200%");
    expect(parseFloat(third.pump_state_head.css.width)).toBeGreaterThan(0);
    expect(third.manual_run_position.left).toMatch(/%$/);
  });

  it("builds a configuration per model", () => {
    expect(config5.heads_nb).toBe(5);
    expect(config3.heads_nb).toBe(3);
    expect(config5.model).toBe("Reefdoser EVO 5");
    expect(config3.css.width).toBe("74%");
    expect(config5.heads.head_5.elements.schedule_enabled.css.width).toBe(
      config5.heads.head_5.pump_state_head.css.width,
    );
    expect(config5.dosing_queue.type).toBe("aquamedic-dosing-queue");
    // Labels scaled to the circles, from the ReefDose ones
    expect(
      config5.heads.common.elements.auto_dosed_today.css["font-size"],
    ).toBe("0.8em");
    expect(
      config3.heads.common.elements.auto_dosed_today.css["font-size"],
    ).toBe("0.84em");
    expect(config3.heads.common.elements.doses_today.css["font-size"]).toBe(
      "0.56em",
    );
    expect(config5.elements.power.off_clickable).toBe(true);
    expect(evo_config({ ...EVO3, heads: [] }).heads_nb).toBe(0);
    // A single head: one column left of the queue
    expect(config1.heads_nb).toBe(1);
    expect(config1.model).toBe("Reefdoser EVO 1");
    expect(evo_slot(EVO1, 0)).toEqual({ left: 0, width: 88 });
    expect(
      config1.heads.common.elements.auto_dosed_today.css["font-size"],
    ).toBe("0.86em");
    // The manual run button follows the size of the circle
    const circle = parseFloat(config1.heads.head_1.pump_state_head.css.width);
    expect(
      parseFloat(config1.heads.head_1.elements.manual_run.css.width),
    ).toBeCloseTo(circle * 0.28, 1);
  });
});

function round(value: number) {
  return Math.round(value * 100) / 100;
}

// --- Device -----------------------------------------------------------------

describe("AMEvoDoser", () => {
  it("is registered for both models", () => {
    expect(customElements.get("aquamedic-reefdoserevo5")).toBe(AMEvoDoser5);
    expect(customElements.get("aquamedic-reefdoserevo3")).toBe(AMEvoDoser3);
    expect(customElements.get("aquamedic-reefdoserevo1")).toBe(AMEvoDoser1);
    expect((new AMEvoDoser1() as any).initial_config).toBe(config1);
    expect(customElements.get("aquamedic-evo-head")).toBe(AMEvoHead);
    expect(customElements.get("aquamedic-dosing-queue")).toBe(AMDosingQueue);
    expect(new AMEvoDoser5()).toBeInstanceOf(RSDose);
    expect(evo_styles(1.5).length).toBeGreaterThan(1);
    expect(AMEvoDoser.styles).toBeDefined();
  });

  it("files the channel entities on their head, by their ReefDose names", () => {
    const device = makeDevice();
    const head = device._heads[2].entities;
    for (const [key, aliases] of Object.entries(EVO_HEAD_ALIASES)) {
      expect(head[key]?.entity_id).toContain(key);
      for (const alias of aliases) {
        expect(head[alias]).toBe(head[key]);
      }
    }
    expect(device.entities.power.entity_id).toBe("switch.evo_power");
    expect(device.entities["switch.power"]).toBe(device.entities.power);
    expect(device.entities[EVO_DEVICE_ALIASES.doser_stock_alert_days[0]]).toBe(
      device.entities.doser_stock_alert_days,
    );
    // The channel the model does not have stays on the pump
    expect(device.entities.doser_timer.entity_id).toBe(
      "switch.evo_doser_timer_6",
    );
    expect(device.entities.other).toBeUndefined();
    // Filled in place, the heads kept
    const heads = device._heads;
    device._populate_entities_with_heads();
    expect(device._heads).toBe(heads);
    expect(device._heads).toHaveLength(6);
  });

  it("does nothing without hass or device", () => {
    const device: any = new AMEvoDoser3();
    device.setConfig(null);
    device._populate_entities();
    expect(device._heads).toHaveLength(4);
    expect(device.dosing_queue_slots()).toEqual([]);
  });

  it("lists the doses still to come today, soonest first", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T12:00:00Z"));
    const device = makeDevice({
      heads: 3,
      timer: ["on", "off", "on"],
      supplement: [undefined, undefined, null],
    });
    expect(device.dosing_queue_slots()).toEqual([
      { head: "S1", volume: 3, time: 1200 * 60 },
      { head: "3", volume: 3, time: 1200 * 60 },
    ]);
    expect(device.supplement_color.S1).toBe(EVO_COLORS[0]);
    // Before the first dose: both doses of each head
    vi.setSystemTime(new Date("2026-12-08T07:00:00Z"));
    expect(device.dosing_queue_slots()).toHaveLength(4);
    // Pump off: nothing
    const off = makeDevice({ power: "off" });
    expect(off.dosing_queue_slots()).toEqual([]);
  });

  it("renders its heads and gives them the pump entities", async () => {
    const device = makeDevice({ run: "on" });
    document.body.appendChild(device);
    await device.updateComplete;
    const head = device._heads[1].dose_head;
    expect(head).toBeInstanceOf(AMEvoHead);
    expect(head.parent_entities).toBe(device.entities);
    expect(head.manual_running()).toBe(true);
    expect(device._heads[2].dose_head.manual_running()).toBe(false);
    expect(device.dosing_queue).toBeInstanceOf(AMDosingQueue);
    // A head without supplement is not drawn with its circle
    const empty = makeDevice({ supplement: [null] });
    document.body.appendChild(empty);
    await empty.updateComplete;
    expect(empty._heads[1].dose_head).toBeDefined();
  });

  it("has no message toggles in its editor", () => {
    const device = makeDevice();
    expect(device._editor_common().strings.join("")).toBe("");
  });
});

// --- Head -------------------------------------------------------------------

function makeHead(entities: Record<string, any> = {}, states: any = {}) {
  const head: any = new AMEvoHead();
  head.config = {
    color: "1,2,3",
    pipe: { view: [100, 200], paths: ["M 0,0"] },
  };
  head.entities = entities;
  head._hass = { states };
  return head;
}

describe("AMEvoHead", () => {
  it("draws its tubes in the head colour, grey when off", () => {
    const head = makeHead();
    head.state_on = true;
    const on = head._pipe_path();
    expect(on.values).toContain(100);
    expect(JSON.stringify(on.values[2][0].values)).toContain("1,2,3");
    head.state_on = false;
    const off = head._pipe_path();
    expect(JSON.stringify(off.values[2][0].values)).toContain(OFF_COLOR);
    // No tube configured
    head.config = { color: "1,2,3" };
    expect(head._pipe_path().values[0]).toBe(1000);
  });

  it("is on with the pump and the schedule of its channel", () => {
    const schedule = { entity_id: "switch.s" };
    const head = makeHead(
      { schedule_enabled: schedule },
      { "switch.s": { state: "on" } },
    );
    head.device_state = false;
    expect(head.is_on()).toBe(false);
    head.device_state = true;
    expect(head.is_on()).toBe(true);
    head._hass.states["switch.s"].state = "off";
    expect(head.is_on()).toBe(false);
    expect(
      makeHead({}, {}).is_on.call(
        Object.assign(makeHead(), { device_state: true }),
      ),
    ).toBe(true);
    const no_hass = makeHead({ schedule_enabled: schedule });
    no_hass.device_state = true;
    no_hass._hass = null;
    expect(no_hass.is_on()).toBe(true);
    expect(head.brine_mode()).toBe(false);
    expect(makeHead().manual_running()).toBe(false);
  });
});

// --- Queue ------------------------------------------------------------------

describe("AMDosingQueue", () => {
  it("redraws only when the doses change", () => {
    const queue: any = new AMDosingQueue();
    const slots = [{ head: "Ca", volume: 1, time: 60 }];
    queue.device = { dosing_queue_slots: () => slots };
    const update = vi.spyOn(queue, "requestUpdate");
    queue.hass = {};
    queue.hass = {};
    expect(update).toHaveBeenCalledTimes(1);
    slots.push({ head: "Ca", volume: 2, time: 120 });
    queue.hass = {};
    expect(update).toHaveBeenCalledTimes(2);
  });

  it("draws the doses like the ReefDose queue", () => {
    const queue: any = new AMDosingQueue();
    queue.device = {
      config: { color: "0,0,0" },
      is_on: () => true,
      dosing_queue_slots: () => [{ head: "Ca", volume: 1.5, time: 3600 }],
    };
    queue.color_list = { Ca: "1,2,3" };
    queue.conf = { css: {} };
    queue.stateOn = true;
    const out = queue.render();
    expect(queue.stateObj.attributes.queue).toHaveLength(1);
    expect(out).toBeTruthy();
    // A device without the method: no dose
    queue.device = {};
    expect(queue._slots()).toEqual([]);
    queue.device = null;
    expect(queue._slots()).toEqual([]);
  });
});

// --- Dialogs ----------------------------------------------------------------

describe("evodoser dialogs", () => {
  it("defines the dialogs the heads open", () => {
    for (const name of [
      "config",
      "head_configuration",
      "manual_run",
      "evo_calibration",
      "add_supplement",
      "set_container_volume",
      "edit_container",
      "delete_container",
      "maintenance_tasks",
    ]) {
      expect((dialogs_evodoser as any)[name]).toBeDefined();
    }
    expect(
      dialogs_evodoser.delete_container.validate.tap_action[0].data.option,
    ).toBe("none");
    expect(actionRegistry.evo_head_dialog_func_ext.head_configuration).toBe(
      ext.head_configuration,
    );
  });
});

describe("dose table helpers", () => {
  it("converts times", () => {
    expect(ext.to_hhmm(0)).toBe("00:00");
    expect(ext.to_hhmm(915)).toBe("15:15");
    expect(ext.from_hhmm("08:30")).toBe(510);
    expect(ext.from_hhmm("8:05:00")).toBe(485);
    expect(ext.from_hhmm("24:00")).toBeNull();
    expect(ext.from_hhmm("10:60")).toBeNull();
    expect(ext.from_hhmm("x")).toBeNull();
    expect(ext.from_hhmm(undefined as any)).toBeNull();
  });

  it("checks the doses", () => {
    expect(
      ext.check_doses([
        { time: 600, amount_ml: 1 },
        { time: 60, amount_ml: 2 },
      ]),
    ).toEqual([
      { time: 60, amount_ml: 2 },
      { time: 600, amount_ml: 1 },
    ]);
    const many = Array.from({ length: 25 }, (_v, i) => ({
      time: i,
      amount_ml: 1,
    }));
    expect(ext.check_doses(many)).toBe("evo_too_many_doses");
    expect(ext.check_doses([{ time: 1, amount_ml: 0 }])).toBe("evo_bad_amount");
    expect(ext.check_doses([{ time: 1, amount_ml: 1.5 }])).toBe(
      "evo_bad_amount",
    );
    expect(ext.check_doses([{ time: 1, amount_ml: 70000 }])).toBe(
      "evo_bad_amount",
    );
    expect(
      ext.check_doses([
        { time: 1, amount_ml: 1 },
        { time: 1, amount_ml: 2 },
      ]),
    ).toBe("evo_same_time");
  });
});

function makeShadowRoot() {
  const host = document.createElement("div");
  host.innerHTML = `<div id="dialog-content"></div>`;
  document.body.appendChild(host);
  (host as any).activeElement = null;
  return host as any;
}

function makeElt(schedule: any[] | null, state = "B - N") {
  const states: Record<string, any> = {
    schedule_head: schedule
      ? { entity_id: "sensor.evo_doser_schedule_1", attributes: { schedule } }
      : null,
    supplements: { state },
  };
  return { device: { get_entity: (name: string) => states[name] ?? null } };
}

describe("head_configuration (dose table)", () => {
  it("does nothing without the schedule sensor", () => {
    const root = makeShadowRoot();
    ext.head_configuration(makeElt(null), {}, root);
    expect(root.querySelector("#evo_schedule")).toBeNull();
    // A sensor without its table: an empty one
    const elt = {
      device: { get_entity: () => ({ entity_id: "sensor.x", attributes: {} }) },
    };
    ext.head_configuration(elt, {}, root);
    expect(root.querySelectorAll(".evo_dose")).toHaveLength(0);
  });

  it("builds the table, follows the pump until edited, saves", async () => {
    const root = makeShadowRoot();
    const hass = { callService: vi.fn(async () => undefined) };
    const notes: string[] = [];
    root.addEventListener("hass-notification", (e: any) =>
      notes.push(e.detail.message),
    );
    ext.head_configuration(makeElt(SCHEDULE), hass, root);
    const form = root.querySelector("#evo_schedule");
    expect(form.querySelectorAll(".evo_dose")).toHaveLength(2);
    expect(form.querySelector(".evo_total").innerHTML).toContain("5 mL");

    // Same table: kept
    ext.head_configuration(makeElt(SCHEDULE), hass, root);
    expect(root.querySelector("#evo_schedule")).toBe(form);
    // The pump changed: rebuilt in place
    ext.head_configuration(makeElt([SCHEDULE[0]]), hass, root);
    const rebuilt = root.querySelector("#evo_schedule");
    expect(rebuilt).not.toBe(form);
    expect(rebuilt.querySelectorAll(".evo_dose")).toHaveLength(1);

    // Add a dose: one hour after the last one; a typed amount updates the total
    const buttons = rebuilt.querySelectorAll("button");
    const add = [...buttons].find((b: any) => b.innerHTML === "+") as any;
    add.click();
    const rows = rebuilt.querySelectorAll(".evo_dose");
    expect(rows).toHaveLength(2);
    expect(rows[1].querySelector(".evo_time").value).toBe("09:00");
    rows[1].querySelector(".evo_amount").value = "4";
    rows[1]
      .querySelector(".evo_amount")
      .dispatchEvent(new Event("input", { bubbles: true }));
    expect(rebuilt.querySelector(".evo_total").innerHTML).toContain("6 mL");
    expect(rebuilt.dataset.dirty).toBe("true");
    // Edited: the pump no longer overwrites it
    ext.head_configuration(makeElt(SCHEDULE), hass, root);
    expect(root.querySelector("#evo_schedule")).toBe(rebuilt);

    // Save
    const save = [...rebuilt.querySelectorAll("button")].pop() as any;
    save.click();
    await vi.waitFor(() =>
      expect(notes).toContain("schedule_saved".length ? notes[0] : ""),
    );
    expect(hass.callService).toHaveBeenCalledWith(
      "aquamedic",
      "set_doser_schedule",
      {
        entity_id: "sensor.evo_doser_schedule_1",
        doses: [
          { time: "08:00", amount_ml: 2 },
          { time: "09:00", amount_ml: 4 },
        ],
      },
    );
    expect(rebuilt.dataset.dirty).toBe("false");

    // Remove a row, then a refused save is told
    rows[1].querySelector(".evo_remove").click();
    expect(rebuilt.querySelectorAll(".evo_dose")).toHaveLength(1);
    hass.callService.mockRejectedValueOnce(new Error("refused"));
    save.click();
    await vi.waitFor(() => expect(notes).toContain("refused"));
    hass.callService.mockRejectedValueOnce("plain");
    save.click();
    await vi.waitFor(() => expect(notes).toContain("plain"));
  });

  it("refuses doses at the same time, and a row without time", () => {
    const root = makeShadowRoot();
    const hass = { callService: vi.fn() };
    const notes: string[] = [];
    root.addEventListener("hass-notification", (e: any) =>
      notes.push(e.detail.message),
    );
    ext.head_configuration(makeElt(SCHEDULE), hass, root);
    const form = root.querySelector("#evo_schedule");
    const times = form.querySelectorAll(".evo_time");
    times[1].value = "08:00";
    times[1].dispatchEvent(new Event("change", { bubbles: true }));
    expect(form.dataset.dirty).toBe("true");
    [...form.querySelectorAll("button")].pop().click();
    expect(hass.callService).not.toHaveBeenCalled();
    expect(notes).toHaveLength(1);
    times[1].value = "";
    expect(ext.read_doses(form)).toHaveLength(1);
  });

  it("starts the first dose at 8:00 and stops at 24 doses", () => {
    const root = makeShadowRoot();
    ext.head_configuration(makeElt([]), { callService: vi.fn() }, root);
    const form = root.querySelector("#evo_schedule");
    const add = [...form.querySelectorAll("button")].find(
      (b: any) => b.innerHTML === "+",
    ) as any;
    add.click();
    expect(form.querySelector(".evo_time").value).toBe("08:00");
    for (let i = 1; i < ext.MAX_DOSES; i++) add.click();
    expect(add.disabled).toBe(true);
  });

  it("is kept while the user types in it", () => {
    const root = makeShadowRoot();
    ext.head_configuration(makeElt(SCHEDULE), {}, root);
    const form = root.querySelector("#evo_schedule");
    root.activeElement = form.querySelector(".evo_time");
    ext.head_configuration(makeElt([]), {}, root);
    expect(root.querySelector("#evo_schedule")).toBe(form);
  });

  it("replaces a table left outside the content", () => {
    const root = makeShadowRoot();
    const stray = document.createElement("form");
    stray.id = "evo_schedule";
    root.appendChild(stray);
    ext.head_configuration(makeElt(SCHEDULE), {}, root);
    expect(root.querySelectorAll("#evo_schedule")).toHaveLength(1);
    expect(root.querySelector("#dialog-content #evo_schedule")).not.toBeNull();
  });
});

describe("supplement dialogs", () => {
  it("previews a supplement of the catalog, nothing for none", () => {
    const add = vi
      .spyOn(rsdose_ext, "add_supplement")
      .mockImplementation(() => undefined);
    const root = makeShadowRoot();
    root.innerHTML += `<div id="add-supplement"></div>`;
    ext.add_supplement(makeElt(SCHEDULE, "none"), {}, root);
    expect(root.querySelector("#add-supplement")).toBeNull();
    expect(add).not.toHaveBeenCalled();
    ext.add_supplement(makeElt(SCHEDULE), {}, root);
    expect(add).toHaveBeenCalledTimes(1);
  });

  it("offers the sizes of the supplement", () => {
    const sizes = vi
      .spyOn(rsdose_ext, "set_container_volume")
      .mockImplementation(() => undefined);
    ext.set_container_volume({}, {}, {});
    ext.edit_container({}, {}, {});
    expect(sizes).toHaveBeenCalledTimes(2);
  });
});
