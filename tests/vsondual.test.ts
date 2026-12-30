// VSON WP8615 dual-port feeder (ha-vson-component): one set of controls per
// port, on top of the WP8621 cloud view.
import { afterEach, describe, expect, it, vi } from "vitest";

import { RSDevice } from "../src/devices/device";
import "../src/devices/index";

const LAST = "2026-12-28T16:15:00+00:00";

function make_hass(states_over: Record<string, string> = {}) {
  const entities: Record<string, any> = {};
  const states: Record<string, any> = {};
  const roles: Record<string, [string, string]> = {
    online: ["binary_sensor", "on"],
    refresh: ["button", "unknown"],
    firmware: ["sensor", "WP8615_A05"],
    feed_left: ["button", "unknown"],
    feed_right: ["button", "unknown"],
    schedule_left: ["switch", "on"],
    schedule_right: ["switch", "off"],
    last_feed_time_left: ["sensor", LAST],
    last_feed_time_right: ["sensor", "unknown"],
  };
  for (const [role, [domain, state]] of Object.entries(roles)) {
    const id = `${domain}.dual_${role}`;
    entities[id] = { entity_id: id, device_id: "dev_dual" };
    states[id] = {
      entity_id: id,
      state: states_over[role] ?? state,
      attributes: { reef_role: role },
    };
  }
  return {
    states,
    entities,
    devices: {
      dev_dual: {
        id: "dev_dual",
        identifiers: [["vson_cloud", "d1"]],
        model: "WP8615",
        name: "Dual feeder",
        disabled_by: null,
      },
    },
    callService: vi.fn(),
  } as any;
}

async function mount(hass: any) {
  const el: any = RSDevice.create_device("vson-wp8615", hass, {}, {
    name: "Dual feeder",
    key: "dev_dual",
    uid: "d1",
    elements: [hass.devices.dev_dual],
  } as any);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const port = (el: any, side: string) =>
  el.shadowRoot.querySelector(`.ff-port.${side}`);

describe("VSONDualFeeder view", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("draws its own picture and one block per port", async () => {
    const el = await mount(make_hass());
    expect(el.config_model()).toBe("WP8615");
    expect(el.shadowRoot.querySelector(".ff-img").src).toContain("wp8615");
    expect(port(el, "left").querySelector(".ff-port-last").textContent).toMatch(
      /28/,
    );
    expect(
      port(el, "right").querySelector(".ff-port-last").textContent,
    ).toContain("--");
    expect(el.shadowRoot.querySelector(".ff-version").textContent).toContain(
      "WP8615_A05",
    );
    expect(el.shadowRoot.querySelector(".ff-refresh")).not.toBeNull();
    // The single-port controls of the WP8621 are not there
    expect(el.shadowRoot.querySelectorAll(".ff-feed")).toHaveLength(2);
    expect(el.shadowRoot.querySelector(".ff-slot")).toBeNull();
  });

  it.each(["left", "right"])("feeds from the %s port only", async (side) => {
    vi.useFakeTimers();
    const hass = make_hass();
    const el = await mount(hass);
    port(el, side).querySelector(".ff-feed").click();
    await el.updateComplete;
    expect(hass.callService.mock.calls).toEqual([
      ["button", "press", { entity_id: `button.dual_feed_${side}` }],
    ]);
    const pellets = el.shadowRoot.querySelectorAll(".ff-pellets");
    expect(pellets).toHaveLength(1);
    expect(pellets[0].classList.contains(side)).toBe(true);
    const other = side === "left" ? "right" : "left";
    expect(port(el, side).querySelector(".ff-feed").disabled).toBe(true);
    expect(port(el, other).querySelector(".ff-feed").disabled).toBe(false);
    vi.advanceTimersByTime(4000); // FEEDING_MS
    await el.updateComplete;
    expect(el.shadowRoot.querySelector(".ff-pellets")).toBeNull();
  });

  it("toggles the schedule of each port", async () => {
    const hass = make_hass();
    const el = await mount(hass);
    const left = port(el, "left").querySelector(".ff-port-schedule");
    const right = port(el, "right").querySelector(".ff-port-schedule");
    expect(left.getAttribute("aria-pressed")).toBe("true");
    expect(right.getAttribute("aria-pressed")).toBe("false");
    left.click();
    right.click();
    expect(hass.callService.mock.calls).toEqual([
      ["switch", "turn_off", { entity_id: "switch.dual_schedule_left" }],
      ["switch", "turn_on", { entity_id: "switch.dual_schedule_right" }],
    ]);
  });

  it("opens the more-info dialogs", async () => {
    const el = await mount(make_hass());
    const ids: string[] = [];
    el.addEventListener("hass-more-info", (e: any) =>
      ids.push(e.detail.entityId),
    );
    el.shadowRoot.querySelector(".ff-img").click();
    port(el, "right").querySelector(".ff-port-last").click();
    el.shadowRoot.querySelector(".ff-version").click();
    expect(ids).toEqual([
      "binary_sensor.dual_online",
      "sensor.dual_last_feed_time_right",
      "sensor.dual_firmware",
    ]);
  });

  it("greys the feeder out when offline and copes with missing entities", async () => {
    const hass = make_hass({ online: "off" });
    for (const id of [
      "sensor.dual_firmware",
      "switch.dual_schedule_left",
      "button.dual_feed_left",
    ]) {
      delete hass.states[id];
      delete hass.entities[id];
    }
    const el = await mount(hass);
    el.device = { ...el.device, name: undefined };
    await el.updateComplete;
    const root = el.shadowRoot;
    expect(root.querySelector(".ff-stage.offline")).not.toBeNull();
    expect(root.querySelector(".ff-version")).toBeNull();
    expect(port(el, "left").querySelector(".ff-port-schedule")).toBeNull();
    expect(port(el, "left").querySelector(".ff-feed").disabled).toBe(true);
  });

  it("stops the animations when removed, and shows its picture disabled", async () => {
    vi.useFakeTimers();
    const el = await mount(make_hass());
    port(el, "left").querySelector(".ff-feed").click();
    port(el, "right").querySelector(".ff-feed").click();
    expect(vi.getTimerCount()).toBeGreaterThanOrEqual(2);
    el.remove();
    expect(el._port_timers.size).toBe(0);

    const hass = make_hass();
    hass.devices.dev_dual.disabled_by = "user";
    const off = await mount(hass);
    expect(off.shadowRoot.querySelector(".disabled_in_ha")).not.toBeNull();
    expect(off.shadowRoot.querySelector(".ff-img").src).toContain("wp8615");
  });
});
