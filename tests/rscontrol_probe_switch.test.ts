// Tests for switching the ReefSense probes off (one by one, or all at once
// for a cleaning)
// Covers: src/devices/redsea/rscontrol/rscontrol.ts
//         src/devices/redsea/rscontrol/control_probe.ts

import { describe, expect, it, vi } from "vitest";
import { render } from "lit";
import {
  RSControlLite,
  SWITCHED_OFF_COLOR,
} from "../src/devices/redsea/rscontrol/rscontrol";
import {
  ControlProbe,
  probe_switched_off,
} from "../src/devices/redsea/rscontrol/control_probe";
import { probes_toggle } from "../src/devices/redsea/rscontrol/rscontrol.common.mapping";
import "../src/devices/index";

class StubHub extends RSControlLite {}
if (!customElements.get("stub-probe-switch-hub"))
  customElements.define("stub-probe-switch-hub", StubHub);

class StubProbe extends ControlProbe {}
if (!customElements.get("stub-probe-switch-probe"))
  customElements.define("stub-probe-switch-probe", StubProbe);

const TEMP = { unit_of_measurement: "°C", ranges: [21, 23, 26, 28] };

/** A hub with a pH probe (and its temperature) and a temperature probe. */
function makeHub(enabled: { ph?: string; temperature?: string } = {}): any {
  const states: Record<string, any> = {};
  const entities: Record<string, any> = {};
  const add = (id: string, key: string, state: string, attrs: any = {}) => {
    states[id] = { entity_id: id, state, attributes: attrs };
    entities[id] = { entity_id: id, device_id: "hub", translation_key: key };
  };
  add("switch.hub_device_state", "device_state", "on");
  const ph = { probe_uid: "0x1", probe_type: "ph", probe_index: 0 };
  const temp = { probe_uid: "0x2", probe_type: "temperature", probe_index: 1 };
  add("sensor.ph", "probe_ph_value", "8.5", {
    ...ph,
    ranges: [7.6, 7.9, 8.4, 8.6],
  });
  add("sensor.ph_temp", "probe_temperature", "29", { ...ph, ...TEMP });
  add("sensor.temp", "probe_temperature", "25", { ...temp, ...TEMP });
  if (enabled.ph !== undefined) {
    add("switch.ph_enabled", "probe_enabled", enabled.ph, ph);
  }
  if (enabled.temperature !== undefined) {
    add("switch.temp_enabled", "probe_enabled", enabled.temperature, temp);
  }
  const hass = {
    states,
    entities,
    devices: {},
    callService: vi.fn(),
    formatEntityState: (s: any) => s.state,
  };
  const hub = new StubHub() as any;
  hub.device = { name: "hub", elements: [{ id: "hub", disabled_by: null }] };
  hub._hass = hass;
  hub.update_config();
  hub._scan_entities();
  return hub;
}

function toDom(template: any): HTMLElement {
  const div = document.createElement("div");
  render(template, div);
  return div;
}

describe("probe_switched_off", () => {
  it("reads the probe_enabled switch", () => {
    expect(probe_switched_off({ state: "off" })).toBe(true);
    expect(probe_switched_off({ state: "on" })).toBe(false);
    expect(probe_switched_off(null)).toBe(false);
  });
});

describe("ControlProbe switched off", () => {
  function makeProbe(enabled: string | null): any {
    const probe = new StubProbe() as any;
    probe.probe_type = "temperature";
    probe.entities = { probe_primary: { entity_id: "sensor.t" } };
    const states: Record<string, any> = {
      "sensor.t": { entity_id: "sensor.t", state: "25", attributes: TEMP },
      // A probe the hub no longer reads looks disconnected too
      "sensor.status": {
        entity_id: "sensor.status",
        state: "disconnected",
        attributes: {},
      },
    };
    probe.entities.probe_status = { entity_id: "sensor.status" };
    if (enabled !== null) {
      probe.entities.probe_enabled = { entity_id: "switch.e" };
      states["switch.e"] = {
        entity_id: "switch.e",
        state: enabled,
        attributes: {},
      };
    }
    probe._hass = { states, entities: {} };
    probe.config = { image: "x.png" };
    probe.state_on = true;
    return probe;
  }

  it("is greyed rather than blinking", () => {
    const off = makeProbe("off");
    expect(off.is_switched_off()).toBe(true);
    const dom = toDom(off._render());
    expect(dom.querySelector(".probe")!.className).toContain("switched_off");
    expect(dom.querySelector(".blink-alert")).toBeNull();
  });

  it("blinks when on and unplugged", () => {
    const on = makeProbe("on");
    expect(on.is_switched_off()).toBe(false);
    expect(toDom(on._render()).querySelector(".blink-alert")).not.toBeNull();
    expect(makeProbe(null).is_switched_off()).toBe(false);
  });
});

describe("RSControl probes switch", () => {
  it("lists the switches and their overall state", () => {
    expect(makeHub().probes_switch_state()).toBe("none");
    expect(makeHub().probe_switches()).toEqual([]);
    const on = makeHub({ ph: "on", temperature: "on" });
    expect(on.probe_switches()).toEqual([
      "switch.ph_enabled",
      "switch.temp_enabled",
    ]);
    expect(on.probes_switch_state()).toBe("on");
    expect(
      makeHub({ ph: "off", temperature: "off" }).probes_switch_state(),
    ).toBe("off");
    expect(
      makeHub({ ph: "off", temperature: "on" }).probes_switch_state(),
    ).toBe("mixed");
  });

  it("switches every probe off, then back on", () => {
    const mixed = makeHub({ ph: "off", temperature: "on" });
    mixed.toggle_all_probes();
    expect(mixed._hass.callService).toHaveBeenCalledWith("switch", "turn_off", {
      entity_id: ["switch.ph_enabled", "switch.temp_enabled"],
    });
    const off = makeHub({ ph: "off", temperature: "off" });
    off.toggle_all_probes();
    expect(off._hass.callService).toHaveBeenCalledWith("switch", "turn_on", {
      entity_id: ["switch.ph_enabled", "switch.temp_enabled"],
    });
    const none = makeHub();
    none.toggle_all_probes();
    expect(none._hass.callService).not.toHaveBeenCalled();
    none._hass = null;
    none.toggle_all_probes();
  });

  it("draws its button on the ReefSense box, lit when every probe is off", () => {
    expect(probes_toggle.icon).toBe("mdi:spray-bottle");
    expect(makeHub()._render_probes_toggle().strings).toBeUndefined();
    const on = makeHub({ ph: "on", temperature: "on" });
    const button = toDom(on._render_probes_toggle()).querySelector(
      ".probes_toggle",
    ) as HTMLElement;
    expect(button.className).not.toContain("all_off");
    button.click();
    expect(on._hass.callService).toHaveBeenCalledWith(
      "switch",
      "turn_off",
      expect.anything(),
    );
    const off = makeHub({ ph: "off", temperature: "off" });
    const lit = toDom(off._render_probes_toggle()).querySelector(
      ".probes_toggle",
    )!;
    expect(lit.className).toContain("all_off");
    // Default icon when the mapping names none
    off.config.probes_toggle = { css: {} };
    const plain = toDom(off._render_probes_toggle()).querySelector("ha-icon")!;
    expect(plain.getAttribute("icon")).toBe("mdi:spray-bottle");
    off.config.probes_toggle = null;
    expect(off._render_probes_toggle().strings).toBeUndefined();
  });

  it("greys the readings of a switched-off probe and never alarms on them", () => {
    const hub = makeHub({ ph: "off", temperature: "on" });
    const item = hub.summary_items().find((i: any) => i.type === "ph");
    expect(item.switched_off).toBe(true);
    // pH 8.5 and its 29 °C are out of range, but the probe is off
    expect(hub.summary_alarm()).toBeNull();
    expect(hub.summary_temperature().entity_id).toBe("sensor.temp");
    expect(hub._trend_readings().map((r: any) => r.entity_id)).toEqual([
      "sensor.temp",
    ]);
    hub.config.summary = hub.config.summary ?? { css: {} };
    const dom = toDom(hub._render_summary());
    const ph = dom.querySelector(".summary_ph") as HTMLElement;
    expect(ph.className).toContain("switched_off");
    expect(ph.getAttribute("style")).toContain(SWITCHED_OFF_COLOR);
    expect(hub._drawn_signature()).toContain("mixed");

    const on = makeHub({ ph: "on", temperature: "on" });
    expect(on.summary_items()[0].switched_off).toBeUndefined();
    expect(on.summary_alarm()).not.toBeNull();
    const dom_on = toDom(on._render_summary());
    expect(dom_on.querySelector(".summary_ph")!.className).not.toContain(
      "switched_off",
    );
  });
});
