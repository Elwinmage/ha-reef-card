/**
 * Test results of a ReefDose head typed in by hand: the editor, its dialog
 * and the actions it calls.
 */
import { describe, expect, it, vi } from "vitest";

import {
  ReefMeasurementHistory,
  from_local_input,
  to_local_input,
} from "../src/base/measurement_history";
import { run_action } from "../src/devices/actions";
import { LAST_MEASUREMENT } from "../src/devices/redsea/rsdose/measurement_history.dialog_func_ext";

const SENSOR = "sensor.doser_head_1_last_test_result";
const RESULTS = [
  {
    at: "2026-11-01T09:00:00+01:00",
    parameter: "kh",
    value: 8.0,
    source: "manual",
  },
  {
    at: "2026-11-08T09:00:00+01:00",
    parameter: "kh",
    value: 7.2,
    source: "redsea_kh",
    suspect: true,
  },
];

function makeHass(response: any = { ok: true }, results: any = RESULTS): any {
  return {
    language: "en",
    states: {
      [SENSOR]: {
        state: "7.2",
        attributes: { measurements: results, unit_of_measurement: "dKH" },
      },
    },
    entities: { [SENSOR]: { device_id: "head1" } },
    callWS: vi.fn().mockResolvedValue({ response }),
  };
}

async function makeView(
  hass: any = makeHass(),
): Promise<ReefMeasurementHistory> {
  const view = document.createElement(
    "reef-measurement-history",
  ) as ReefMeasurementHistory;
  view.entity_id = SENSOR;
  view.hass = hass;
  document.body.appendChild(view);
  await view.updateComplete;
  return view;
}

const $ = (view: ReefMeasurementHistory, selector: string) =>
  view.shadowRoot!.querySelector(selector) as any;
const $$ = (view: ReefMeasurementHistory, selector: string) =>
  Array.from(view.shadowRoot!.querySelectorAll(selector)) as any[];

describe("local date helpers", () => {
  it("round-trip a datetime-local value", () => {
    const value = to_local_input(new Date(2026, 10, 2, 7, 5));
    expect(value).toBe("2026-11-02T07:05");
    expect(from_local_input(value)).toBe("2026-11-02 07:05:00");
  });
});

describe("reef-measurement-history", () => {
  it("lists the results, newest first, suspect ones flagged", async () => {
    const view = await makeView();
    const rows = $$(view, ".row");
    expect(rows).toHaveLength(2);
    expect(rows[0].classList.contains("suspect")).toBe(true);
    expect(rows[0].textContent).toContain("7.2 dKH");
    expect(rows[0].textContent).toContain("redsea_kh");
    expect(rows[1].textContent).not.toContain("manual");
    expect(view.device_id()).toBe("head1");
    view.remove();
  });

  it("tells when there is no result", async () => {
    const hass = makeHass();
    hass.states[SENSOR].attributes = {};
    const view = await makeView(hass);
    expect($(view, ".empty")).toBeTruthy();
    view.remove();
  });

  it("redraws only when the results change", async () => {
    const view = await makeView();
    const spy = vi.spyOn(view, "requestUpdate");
    view.hass = makeHass();
    expect(spy).not.toHaveBeenCalled();
    view.hass = makeHass({ ok: true }, [RESULTS[0]]);
    expect(spy).toHaveBeenCalled();
    view.remove();
  });

  it("adds a result at a date", async () => {
    const hass = makeHass();
    const view = await makeView(hass);
    $(view, "#new-at").value = "2026-10-30T08:15";
    $(view, "#new-value").value = "8.4";
    $(view, ".add button").click();
    await vi.waitFor(() => expect(hass.callWS).toHaveBeenCalled());
    await view.updateComplete;
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "call_service",
      domain: "redsea",
      service: "record_measurement",
      service_data: {
        device_id: "head1",
        value: 8.4,
        measured_at: "2026-10-30 08:15:00",
      },
      return_response: true,
    });
    expect($(view, "#new-value").value).toBe("");
    view.remove();
  });

  it("refuses an incomplete result", async () => {
    const hass = makeHass();
    const view = await makeView(hass);
    $(view, "#new-value").value = "";
    $(view, "#new-at").value = "";
    await view.add();
    expect(hass.callWS).not.toHaveBeenCalled();
    expect(view._error).toBeTruthy();
    view.remove();
  });

  it("shows the error of the integration", async () => {
    const hass = makeHass({ ok: false, error: "no kh measurement" });
    const view = await makeView(hass);
    $(view, "#new-value").value = "8";
    await view.add();
    await view.updateComplete;
    expect($(view, ".error").textContent).toContain("no kh measurement");
    // A rejected call too
    hass.callWS.mockRejectedValueOnce(new Error("socket closed"));
    expect(await view.call("delete_measurement", {})).toBe(false);
    expect(view._error).toBe("socket closed");
    view.remove();
  });

  it("cannot act without the device of the head", async () => {
    const hass = makeHass();
    hass.entities = {};
    const view = await makeView(hass);
    expect(await view.call("delete_measurement", {})).toBe(false);
    expect(hass.callWS).not.toHaveBeenCalled();
    view.remove();
  });

  it("corrects a result, its date only when changed", async () => {
    const hass = makeHass();
    const view = await makeView(hass);
    // The edit button of the newest one
    $$(view, ".row button")[0].click();
    await view.updateComplete;
    expect($(view, ".row.editing")).toBeTruthy();
    $(view, "#edit-value").value = "7.6";
    $(view, ".row.editing button").click();
    await vi.waitFor(() => expect(hass.callWS).toHaveBeenCalled());
    expect(hass.callWS.mock.calls[0][0].service_data).toEqual({
      device_id: "head1",
      measured_at: RESULTS[1]!.at,
      value: 7.6,
      parameter: "kh",
    });
    await view.updateComplete;
    expect(view._editing).toBe("");

    view._editing = RESULTS[1]!.at;
    await view.updateComplete;
    $(view, "#edit-at").value = "2026-11-07T21:00";
    await view.save(RESULTS[1]!);
    expect(hass.callWS.mock.calls[1][0].service_data.new_measured_at).toBe(
      "2026-11-07 21:00:00",
    );
    // Cancel
    view._editing = RESULTS[1]!.at;
    await view.updateComplete;
    $$(view, ".row.editing button")[1].click();
    expect(view._editing).toBe("");
    view.remove();
  });

  it("keeps editing when the correction is refused or incomplete", async () => {
    const hass = makeHass({ ok: false, error: "nope" });
    const view = await makeView(hass);
    view._editing = RESULTS[0]!.at;
    await view.updateComplete;
    await view.save({ at: RESULTS[0]!.at, value: 8 });
    expect(view._editing).toBe(RESULTS[0]!.at);
    expect(hass.callWS.mock.calls[0][0].service_data.parameter).toBeUndefined();
    $(view, "#edit-at").value = "";
    await view.save(RESULTS[0]!);
    expect(view._error).toBeTruthy();
    view.remove();
  });

  it("deletes on a second click", async () => {
    const hass = makeHass();
    const view = await makeView(hass);
    const del = () => $$(view, ".row button.delete")[0];
    del().click();
    await view.updateComplete;
    expect(hass.callWS).not.toHaveBeenCalled();
    expect(del().textContent).toContain("Delete?");
    del().click();
    await vi.waitFor(() => expect(hass.callWS).toHaveBeenCalled());
    expect(hass.callWS.mock.calls[0][0]).toMatchObject({
      service: "delete_measurement",
      service_data: { measured_at: RESULTS[1]!.at, parameter: "kh" },
    });
    await view.delete_entry({ at: "x", value: 1 });
    await view.delete_entry({ at: "x", value: 1 });
    expect(hass.callWS.mock.calls[1][0].service_data).toEqual({
      device_id: "head1",
      measured_at: "x",
    });
    view.remove();
  });

  it("prints a date it cannot format as is", async () => {
    const view = await makeView();
    const spy = vi
      .spyOn(Date.prototype, "toLocaleString")
      .mockImplementation(() => {
        throw new RangeError("bad locale");
      });
    expect((view as any)._when("2026-11-01")).toBe("2026-11-01");
    spy.mockRestore();
    view.remove();
  });
});

describe("regulation_history dialog", () => {
  function makeRoot(): any {
    const root = document.createElement("div");
    root.innerHTML = `<div id="dialog-content"></div>`;
    return root;
  }
  const device = {
    get_entity: (key: string) =>
      key === LAST_MEASUREMENT ? { entity_id: SENSOR } : null,
  };

  it("builds the editor once, then hands it the new hass", () => {
    const root = makeRoot();
    const hass = makeHass();
    run_action(
      "measurement_history_dialog_func_ext",
      "regulation_history",
      { device },
      hass,
      root,
    );
    const view = root.querySelector("reef-measurement-history") as any;
    expect(view.entity_id).toBe(SENSOR);
    const other = makeHass();
    run_action(
      "measurement_history_dialog_func_ext",
      "regulation_history",
      { device },
      other,
      root,
    );
    expect(root.querySelectorAll("reef-measurement-history")).toHaveLength(1);
    expect(view.hass).toBe(other);
  });

  it("draws nothing without the head or its sensor", () => {
    const root = makeRoot();
    run_action(
      "measurement_history_dialog_func_ext",
      "regulation_history",
      {},
      makeHass(),
      root,
    );
    run_action(
      "measurement_history_dialog_func_ext",
      "regulation_history",
      { device: { get_entity: () => null } },
      makeHass(),
      root,
    );
    expect(root.querySelector("reef-measurement-history")).toBeNull();
  });
});

describe("reef-measurement-history answers", () => {
  it("reads an answer without response, an error without text", async () => {
    const hass = makeHass();
    const view = await makeView(hass);
    hass.callWS.mockResolvedValueOnce({});
    expect(await view.call("delete_measurement", {})).toBe(true);
    hass.callWS.mockResolvedValueOnce({ response: { ok: false } });
    expect(await view.call("delete_measurement", {})).toBe(false);
    expect(view._error).toBe("");
    hass.callWS.mockRejectedValueOnce("boom");
    expect(await view.call("delete_measurement", {})).toBe(false);
    expect(view._error).toBe("boom");
    view.remove();
  });
});

describe("custom elements", () => {
  it("are defined once, whatever the imports", async () => {
    vi.resetModules();
    await import("../src/base/measurement_history");
    await import("../src/base/reef_alarms");
    await import("../src/base/reef_parameters");
    expect(customElements.get("reef-measurement-history")).toBeTruthy();
    expect(customElements.get("reef-alarms")).toBeTruthy();
    expect(customElements.get("reef-alarms-card")).toBeTruthy();
    expect(customElements.get("reef-parameters-card")).toBeTruthy();
  });
});

describe("reef-measurement-history from a reeftank sensor", () => {
  const TANK = "sensor.reefer_425_ca";

  function tankHass(results: any = []): any {
    return {
      language: "en",
      states: {
        [TANK]: {
          state: "430",
          attributes: {
            measurements: results,
            unit_of_measurement: "ppm",
            aquarium: "a1b2",
            reef_parameter: "ca",
          },
        },
      },
      entities: { [TANK]: { platform: "reeftank", device_id: "tankdev" } },
      callWS: vi.fn().mockResolvedValue({}),
    };
  }

  async function tankView(hass: any): Promise<ReefMeasurementHistory> {
    const view = document.createElement(
      "reef-measurement-history",
    ) as ReefMeasurementHistory;
    view.entity_id = TANK;
    view.hass = hass;
    document.body.appendChild(view);
    await view.updateComplete;
    return view;
  }

  it("records through the reeftank water_test action", async () => {
    const hass = tankHass();
    const view = await tankView(hass);
    expect(view.reeftank()).toBe(true);
    $(view, "#new-at").value = "2026-10-30T08:15";
    $(view, "#new-value").value = "432";
    $(view, ".add button").click();
    await vi.waitFor(() => expect(hass.callWS).toHaveBeenCalled());
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "call_service",
      domain: "reeftank",
      service: "water_test",
      service_data: {
        aquarium: "a1b2",
        parameter: "ca",
        value: 432,
        at: "2026-10-30 08:15:00",
      },
    });
    view.remove();
  });

  it("corrects a result through water_test_update", async () => {
    const AT = "2026-11-01T08:00:00+00:00";
    const hass = tankHass([{ at: AT, parameter: "ca", value: 430 }]);
    const view = await tankView(hass);
    ($(view, ".row button") as HTMLButtonElement).click();
    await view.updateComplete;
    // Value only: the date is kept
    $(view, "#edit-value").value = "425";
    await view.save(view.entries()[0]);
    expect(hass.callWS).toHaveBeenLastCalledWith({
      type: "call_service",
      domain: "reeftank",
      service: "water_test_update",
      service_data: { aquarium: "a1b2", parameter: "ca", at: AT, value: 425 },
    });
    // Moved to another date
    view._editing = AT;
    await view.updateComplete;
    $(view, "#edit-at").value = "2026-10-31T07:30";
    $(view, "#edit-value").value = "425";
    await view.save(view.entries()[0]);
    expect(hass.callWS).toHaveBeenLastCalledWith({
      type: "call_service",
      domain: "reeftank",
      service: "water_test_update",
      service_data: {
        aquarium: "a1b2",
        parameter: "ca",
        at: AT,
        value: 425,
        new_at: "2026-10-31 07:30:00",
      },
    });
    view.remove();
  });

  it("deletes a result through water_test_delete, after a confirm", async () => {
    const AT = "2026-11-01T08:00:00+00:00";
    const hass = tankHass([{ at: AT, parameter: "ca", value: 430 }]);
    const view = await tankView(hass);
    const entry = view.entries()[0];
    await view.delete_entry(entry);
    expect(hass.callWS).not.toHaveBeenCalled();
    await view.delete_entry(entry);
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "call_service",
      domain: "reeftank",
      service: "water_test_delete",
      service_data: { aquarium: "a1b2", parameter: "ca", at: AT },
    });
    view.remove();
  });

  it("reports when the aquarium or chemistry is missing", async () => {
    const hass = tankHass();
    delete hass.states[TANK].attributes.aquarium;
    const view = await tankView(hass);
    $(view, "#new-at").value = "2026-10-30T08:15";
    $(view, "#new-value").value = "432";
    await view.add();
    expect(hass.callWS).not.toHaveBeenCalled();
    expect($(view, ".error")).toBeTruthy();
    view.remove();
  });

  it("reports when the service bus is unavailable", async () => {
    const hass = tankHass();
    hass.callWS = undefined;
    const view = await tankView(hass);
    expect(await view.call("water_test", {})).toBe(false);
    await view.updateComplete;
    expect($(view, ".error")).toBeTruthy();
    view.remove();
  });

  it("refuses before the aquarium sensor has any attribute", async () => {
    const hass = tankHass();
    hass.states[TANK] = { state: "unknown" };
    const view = await tankView(hass);
    expect(await view.call("water_test", {})).toBe(false);
    expect(hass.callWS).not.toHaveBeenCalled();
    view.remove();
  });
});

describe("reef-measurement-history of a Reefdoser EVO channel", () => {
  const LAST = "sensor.reefdoser_channel_1_last_test_result";

  it("calls the aquamedic actions by the channel's entity", async () => {
    const AT = "2026-11-01T08:00:00+00:00";
    const hass: any = {
      language: "en",
      states: {
        [LAST]: {
          state: "8",
          attributes: {
            measurements: [{ at: AT, parameter: "kh", value: 8 }],
            unit_of_measurement: "dKH",
          },
        },
      },
      entities: { [LAST]: { platform: "aquamedic", device_id: "pump" } },
      callWS: vi.fn().mockResolvedValue({ response: { ok: true } }),
    };
    const view = document.createElement(
      "reef-measurement-history",
    ) as ReefMeasurementHistory;
    view.entity_id = LAST;
    view.hass = hass;
    document.body.appendChild(view);
    await view.updateComplete;
    expect(view.aquamedic()).toBe(true);
    const entry = view.entries()[0];
    await view.delete_entry(entry);
    await view.delete_entry(entry);
    expect(hass.callWS).toHaveBeenLastCalledWith({
      type: "call_service",
      domain: "aquamedic",
      service: "delete_measurement",
      service_data: { entity_id: LAST, measured_at: AT, parameter: "kh" },
      return_response: true,
    });
    view.remove();
  });
});
