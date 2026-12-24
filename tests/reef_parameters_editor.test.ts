/**
 * The visual editor of the water parameters card: one row per chemistry, a
 * source bound to each ticked one, and the config-changed events it fires.
 */
import { describe, expect, it, vi } from "vitest";

import "../src/base/reef_parameters";
import "../src/base/reef_parameters_editor";
import { ReefParametersCard } from "../src/base/reef_parameters";
import { ReefParametersCardEditor } from "../src/base/reef_parameters_editor";

const KH = "sensor.reefer_425_kh";
const TEMP = "sensor.tank_temp";

function makeHass(): any {
  return {
    language: "en",
    states: {
      [KH]: {
        state: "8.2",
        attributes: {
          unit_of_measurement: "dKH",
          reef_parameter: "kh",
          friendly_name: "Reefer 425 KH",
        },
      },
      [TEMP]: {
        state: "25.4",
        attributes: { unit_of_measurement: "°C", device_class: "temperature" },
      },
    },
    entities: {
      [KH]: { platform: "reeftank" },
      [TEMP]: { platform: "template" },
    },
  };
}

async function makeEditor(config: any = {}, hass: any = makeHass()) {
  const editor = document.createElement(
    "reef-parameters-card-editor",
  ) as ReefParametersCardEditor;
  editor.setConfig(config);
  editor.hass = hass;
  document.body.appendChild(editor);
  await editor.updateComplete;
  return editor;
}

const $$ = (el: Element, selector: string) =>
  Array.from(el.shadowRoot!.querySelectorAll(selector)) as any[];

function nextConfig(editor: ReefParametersCardEditor): Promise<any> {
  return new Promise((resolve) => {
    editor.addEventListener(
      "config-changed",
      (e: any) => resolve(e.detail.config),
      { once: true },
    );
  });
}

/** The same bench, with the KH sensor filed against a named aquarium. */
function makeTankHass(): any {
  const hass = makeHass();
  hass.states[KH].attributes.aquarium = "a1b2";
  hass.entities[KH].device_id = "dev_a1b2";
  hass.devices = { dev_a1b2: { name: "Reefer 425" } };
  return hass;
}

const PROBE = "sensor.my_own_kh_probe";

describe("reef-parameters-card-editor, following one aquarium", () => {
  it("offers the aquariums, and nothing when reeftank backs none", async () => {
    const editor = await makeEditor({}, makeTankHass());
    const select = editor.shadowRoot!.querySelector(
      ".field select",
    ) as HTMLSelectElement;
    expect([...select.options].map((o) => o.value)).toEqual(["", "a1b2"]);
    expect([...select.options].map((o) => o.textContent!.trim())).toEqual([
      "Every aquarium",
      "Reefer 425",
    ]);
    editor.remove();
    // No aquarium known: no picker at all
    const plain = await makeEditor({});
    expect(plain.shadowRoot!.querySelector("#aquarium")).toBeNull();
    plain.remove();
  });

  it("drops the overrides of the tank being left", async () => {
    const editor = await makeEditor(
      { aquarium: "c3d4", parameters: [{ chemistry: "kh", hide: true }] },
      makeTankHass(),
    );
    const select = editor.shadowRoot!.querySelector(
      ".field select",
    ) as HTMLSelectElement;
    const pending = nextConfig(editor);
    select.value = "a1b2";
    select.dispatchEvent(new Event("change"));
    expect(await pending).toEqual({ aquarium: "a1b2" });
    editor.remove();
  });

  it("goes back to following every aquarium", async () => {
    const editor = await makeEditor({ aquarium: "a1b2" }, makeTankHass());
    const select = editor.shadowRoot!.querySelector(
      ".field select",
    ) as HTMLSelectElement;
    const pending = nextConfig(editor);
    select.value = "";
    select.dispatchEvent(new Event("change"));
    expect(await pending).toEqual({});
    editor.remove();
  });

  it("writes only what differs from the aquarium", async () => {
    const hass = makeTankHass();
    hass.states[PROBE] = {
      state: "8.1",
      attributes: { unit_of_measurement: "dKH" },
    };
    hass.entities[PROBE] = { platform: "template" };
    const editor = await makeEditor({ aquarium: "a1b2" }, hass);
    const pending = nextConfig(editor);
    (editor as any)._source("kh", PROBE);
    expect(await pending).toEqual({
      aquarium: "a1b2",
      parameters: [{ chemistry: "kh", source: PROBE }],
    });
    editor.remove();
  });

  it("records an unticked chemistry of the aquarium as hidden", async () => {
    const editor = await makeEditor({ aquarium: "a1b2" }, makeTankHass());
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const box = kh.querySelector("input[type=checkbox]");
    // The aquarium's chemistries are ticked without being configured
    expect(box.checked).toBe(true);
    const pending = nextConfig(editor);
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    expect(await pending).toEqual({
      aquarium: "a1b2",
      parameters: [{ chemistry: "kh", hide: true }],
    });
    editor.remove();
  });

  it("drops the overrides once nothing differs any more", async () => {
    const editor = await makeEditor(
      { aquarium: "a1b2", parameters: [{ chemistry: "kh", hide: true }] },
      makeTankHass(),
    );
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const box = kh.querySelector("input[type=checkbox]");
    expect(box.checked).toBe(false);
    const pending = nextConfig(editor);
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    expect(await pending).toEqual({ aquarium: "a1b2" });
    editor.remove();
  });
});

describe("reef-parameters-card-editor", () => {
  it("is the card's config element", () => {
    expect(ReefParametersCard.getConfigElement().tagName.toLowerCase()).toBe(
      "reef-parameters-card-editor",
    );
  });

  it("lists every chemistry, ticking the configured ones", async () => {
    const editor = await makeEditor({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    const rows = $$(editor, ".row");
    // One row per chemistry of the catalogue
    expect(rows.length).toBeGreaterThan(10);
    const kh = rows.find((r) => r.textContent.trim().startsWith("KH"));
    expect(kh.querySelector("input[type=checkbox]").checked).toBe(true);
    // Its source select holds the reeftank sensor, by friendly name
    const option = kh.querySelector("select option");
    expect(option.value).toBe(KH);
    expect(option.textContent.trim()).toBe("Reefer 425 KH");
    expect(editor.hass).toBeTruthy();
    editor.remove();
  });

  it("follows a chemistry with its first compatible source", async () => {
    const editor = await makeEditor({});
    const temp = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("Temperature"),
    );
    const box = temp.querySelector("input[type=checkbox]");
    const pending = nextConfig(editor);
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    const config = await pending;
    // The chemistries the card already draws stay followed: ticking one more
    // adds to them instead of silently dropping them.
    expect(config.parameters).toEqual([
      { chemistry: "kh", source: KH },
      { chemistry: "temperature", source: TEMP },
    ]);
    editor.remove();
  });

  it("unfollows a chemistry", async () => {
    const editor = await makeEditor({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const box = kh.querySelector("input[type=checkbox]");
    const pending = nextConfig(editor);
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    expect((await pending).parameters).toEqual([]);
    editor.remove();
  });

  it("changes the source, any sensor, hand-typed kept", async () => {
    const editor = await makeEditor({
      parameters: [{ chemistry: "kh", source: "sensor.custom_kh" }],
    });
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const select = kh.querySelector("select");
    const values = Array.from(select.querySelectorAll("option")).map(
      (o: any) => o.value,
    );
    // Every sensor is offered, the hand-typed source among them
    expect(values).toContain(KH);
    expect(values).toContain(TEMP);
    expect(values).toContain("sensor.custom_kh");
    const pending = nextConfig(editor);
    select.value = KH;
    select.dispatchEvent(new Event("change"));
    expect((await pending).parameters).toEqual([
      { chemistry: "kh", source: KH },
    ]);
    editor.remove();
  });

  it("offers every sensor as a possible source", async () => {
    const editor = await makeEditor({
      parameters: [{ chemistry: "mg", source: "" }],
    });
    const mg = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("Mg"),
    );
    const values = Array.from(
      mg.querySelector("select").querySelectorAll("option"),
    ).map((o: any) => o.value);
    // Even a probe the card does not recognise for Mg can be picked
    expect(values).toEqual([KH, TEMP]);
    editor.remove();
  });

  it("shows an empty option when there is no sensor at all", async () => {
    const hass = makeHass();
    hass.states = {};
    const editor = await makeEditor(
      { parameters: [{ chemistry: "mg", source: "" }] },
      hass,
    );
    const mg = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("Mg"),
    );
    const empty = mg.querySelector("select option");
    expect(empty.value).toBe("");
    expect(empty.textContent.trim()).toBe("No compatible entity");
    editor.remove();
  });

  it("uses ha-entity-picker when the frontend provides it", async () => {
    if (!customElements.get("ha-entity-picker")) {
      customElements.define("ha-entity-picker", class extends HTMLElement {});
    }
    const editor = await makeEditor({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    const picker: any = editor.shadowRoot!.querySelector("ha-entity-picker");
    expect(picker).toBeTruthy();
    expect(picker.value).toBe(KH);
    const pending = nextConfig(editor);
    picker.dispatchEvent(
      new CustomEvent("value-changed", { detail: { value: "sensor.new " } }),
    );
    expect((await pending).parameters).toEqual([
      { chemistry: "kh", source: "sensor.new" },
    ]);
    editor.remove();
  });

  it("edits the title and the window", async () => {
    const editor = await makeEditor({ title: "Old", days: 30 });
    const [title, days] = $$(editor, ".field input");
    let pending = nextConfig(editor);
    title.value = "Tests";
    title.dispatchEvent(new Event("input"));
    expect((await pending).title).toBe("Tests");
    // Cleared: dropped from the config
    pending = nextConfig(editor);
    title.value = "";
    title.dispatchEvent(new Event("input"));
    expect((await pending).title).toBeUndefined();
    // Days: a number, then cleared
    pending = nextConfig(editor);
    days.value = "60";
    days.dispatchEvent(new Event("input"));
    expect((await pending).days).toBe(60);
    pending = nextConfig(editor);
    days.value = "";
    days.dispatchEvent(new Event("input"));
    expect((await pending).days).toBeUndefined();
    editor.remove();
  });

  it("edits the four bounds of a followed chemistry", async () => {
    const editor = await makeEditor({
      parameters: [{ chemistry: "kh", source: KH }],
    });
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const entry = kh.closest(".entry");
    const bounds = entry.querySelectorAll(".bounds input[type=number]");
    expect(bounds).toHaveLength(4);
    const pending = nextConfig(editor);
    bounds[0].value = "7.2";
    bounds[0].dispatchEvent(new Event("input"));
    const cfg = await pending;
    // Editing one bound seeds the rest from the defaults
    expect(cfg.parameters[0].ranges).toHaveLength(4);
    expect(cfg.parameters[0].ranges[0]).toBe(7.2);
    // A blank value leaves the bound untouched
    const kept = nextConfig(editor);
    const again = editor.shadowRoot!.querySelector(
      ".entry .bounds input[type=number]",
    ) as HTMLInputElement;
    again.value = "";
    again.dispatchEvent(new Event("input"));
    expect((await kept).parameters[0].ranges).toHaveLength(4);
    editor.remove();
  });

  it("defers to the integration bounds when the source provides them", async () => {
    const hass = makeHass();
    hass.states[KH].attributes.ranges = [7, 7.8, 9, 10.5];
    const editor = await makeEditor(
      { parameters: [{ chemistry: "kh", source: KH }] },
      hass,
    );
    const kh = $$(editor, ".row").find((r) =>
      r.textContent.trim().startsWith("KH"),
    );
    const entry = kh.closest(".entry");
    expect(entry.querySelector(".bounds.note")).toBeTruthy();
    expect(entry.querySelectorAll(".bounds input[type=number]")).toHaveLength(
      0,
    );
    editor.remove();
  });

  it("ignores a source change on a chemistry not followed", async () => {
    const editor = await makeEditor({});
    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    // Nothing backs magnesium here, so no row of it is followed
    (editor as any)._source("mg", KH);
    expect(changed).not.toHaveBeenCalled();
    editor.remove();
  });
});

describe("reef-parameters-card-editor, order of the chemistries", () => {
  const PH = "sensor.tank_ph";
  function makeOrderHass(): any {
    const hass = makeTankHass();
    hass.states[PH] = {
      state: "8.1",
      attributes: { unit_of_measurement: "pH", device_class: "ph" },
    };
    hass.entities[PH] = { platform: "template" };
    return hass;
  }
  const listed = {
    parameters: [
      { chemistry: "kh", source: KH },
      { chemistry: "ph", source: PH },
    ],
  };
  const followedNames = (editor: ReefParametersCardEditor) =>
    $$(editor, ".followed .follow").map((l: any) => l.textContent.trim());

  it("lists the followed chemistries first, in the card's order", async () => {
    const editor = await makeEditor(
      { ...listed, order: ["ph"] },
      makeOrderHass(),
    );
    expect(followedNames(editor)).toEqual(["pH", "KH"]);
    // The unticked ones follow, outside the reorderable list
    const all = $$(editor, ".follow").length;
    expect(all).toBeGreaterThan(2);
    editor.remove();
  });

  it("reorders the parameters list itself without an aquarium", async () => {
    const editor = await makeEditor({ ...listed }, makeOrderHass());
    const [up_first] = $$(editor, ".followed .move .up");
    expect(up_first.disabled).toBe(true);
    const pending = nextConfig(editor);
    $$(editor, ".followed .move .down")[0].click();
    const config = await pending;
    expect(config.parameters.map((p: any) => p.chemistry)).toEqual([
      "ph",
      "kh",
    ]);
    expect(config.order).toBeUndefined();
    editor.remove();
  });

  it("writes `order` under an aquarium", async () => {
    const editor = await makeEditor(
      {
        aquarium: "a1b2",
        parameters: [{ chemistry: "ph", source: PH }],
      },
      makeOrderHass(),
    );
    expect(followedNames(editor)).toEqual(["KH", "pH"]);
    const pending = nextConfig(editor);
    $$(editor, ".followed .move .up")[1].click();
    const config = await pending;
    expect(config.order).toEqual(["ph", "kh"]);
    expect(config.parameters).toEqual([{ chemistry: "ph", source: PH }]);
    editor.remove();
  });

  it("ignores a move out of the list", async () => {
    const editor = await makeEditor({ ...listed }, makeOrderHass());
    const spy = vi.fn();
    editor.addEventListener("config-changed", spy);
    (editor as any)._move(0, 0);
    (editor as any)._move(-1, 0);
    (editor as any)._move(0, 5);
    expect(spy).not.toHaveBeenCalled();
    editor.remove();
  });

  it("forgets an unticked chemistry in `order`, and `order` when empty", async () => {
    const editor = await makeEditor(
      { ...listed, order: ["ph", "kh"] },
      makeOrderHass(),
    );
    let pending = nextConfig(editor);
    let box = $$(editor, ".followed .follow input")[0];
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    let config = await pending;
    expect(config.order).toEqual(["kh"]);
    editor.setConfig(config);
    await editor.updateComplete;
    pending = nextConfig(editor);
    box = $$(editor, ".followed .follow input")[0];
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    config = await pending;
    expect(config.order).toBeUndefined();
    editor.remove();
  });

  it("drops `order` with the overrides when the aquarium changes", async () => {
    const editor = await makeEditor(
      { aquarium: "c3d4", order: ["kh"] },
      makeOrderHass(),
    );
    const select = editor.shadowRoot!.querySelector(
      ".field select",
    ) as HTMLSelectElement;
    const pending = nextConfig(editor);
    select.value = "a1b2";
    select.dispatchEvent(new Event("change"));
    expect(await pending).toEqual({ aquarium: "a1b2" });
    editor.remove();
  });

  it("uses Home Assistant's ha-sortable when it is loaded", async () => {
    if (!customElements.get("ha-sortable"))
      customElements.define("ha-sortable", class extends HTMLElement {});
    const editor = await makeEditor({ ...listed }, makeOrderHass());
    const sortable = editor.shadowRoot!.querySelector("ha-sortable") as any;
    expect(sortable).not.toBeNull();
    expect(sortable.getAttribute("handle-selector")).toBe(".handle");
    expect($$(editor, ".followed .handle").length).toBe(2);
    expect($$(editor, ".followed .move").length).toBe(0);
    const pending = nextConfig(editor);
    sortable.dispatchEvent(
      new CustomEvent("item-moved", { detail: { oldIndex: 1, newIndex: 0 } }),
    );
    const config = await pending;
    expect(config.parameters.map((p: any) => p.chemistry)).toEqual([
      "ph",
      "kh",
    ]);
    editor.remove();
  });
});

describe("look, water and colours (issues #136, #140)", () => {
  const conf = (over: any = {}) => ({
    parameters: [{ chemistry: "kh", source: KH }],
    ...over,
  });
  const change = async (editor: any, el: any, value: any) => {
    const pending = nextConfig(editor);
    if (typeof value === "boolean") el.checked = value;
    else el.value = value;
    el.dispatchEvent(new Event("change"));
    const config = await pending;
    await editor.updateComplete;
    return config;
  };
  const click = async (editor: any, el: any) => {
    const pending = nextConfig(editor);
    el.click();
    const config = await pending;
    await editor.updateComplete;
    return config;
  };
  const q = (editor: any, sel: string) => editor.shadowRoot.querySelector(sel);

  it("writes the options of the card, not their defaults", async () => {
    const editor: any = await makeEditor(conf());
    const style = q(editor, "#display_style");
    expect((await change(editor, style, "gauge")).display_style).toBe("gauge");
    expect(await change(editor, style, "bar")).not.toHaveProperty(
      "display_style",
    );
    const water = q(editor, "#water");
    expect((await change(editor, water, "freshwater")).water).toBe(
      "freshwater",
    );
    // The bounds shown follow the water
    expect(q(editor, ".entry .bounds input[type=number]").value).toBe("1");
    expect(await change(editor, water, "")).not.toHaveProperty("water");
    const stats = q(editor, "#stats");
    expect((await change(editor, stats, false)).stats).toBe(false);
    expect(await change(editor, stats, true)).not.toHaveProperty("stats");
    const fill = q(editor, "#graph_fill");
    expect(fill.checked).toBe(true);
    expect((await change(editor, fill, false)).graph_fill).toBe(false);
    expect(await change(editor, fill, true)).not.toHaveProperty("graph_fill");
    const columns = q(editor, "#columns");
    expect((await change(editor, columns, "4")).columns).toBe(4);
    expect(await change(editor, columns, "")).not.toHaveProperty("columns");
    editor.remove();
  });

  it("sets the colours of the card, then forgets them", async () => {
    const editor: any = await makeEditor(conf());
    const first = q(editor, ".colors input[type=color]");
    const config = await change(editor, first, "#0000ff");
    expect(config.colors).toEqual(["#0000ff", null, null, null, null]);
    // The swatches of a chemistry start from the card's
    expect(q(editor, ".bounds input[type=color]").value).toBe("#0000ff");
    expect(await click(editor, q(editor, ".colors .reset"))).not.toHaveProperty(
      "colors",
    );
    editor.remove();
  });

  it("sets the colours of one chemistry, and resets it", async () => {
    const editor: any = await makeEditor(conf());
    const last = editor.shadowRoot.querySelectorAll(
      ".bounds input[type=color]",
    )[4];
    let config = await change(editor, last, "#ff00ff");
    expect(config.parameters[0].colors).toEqual([
      null,
      null,
      null,
      null,
      "#ff00ff",
    ]);
    config = await click(editor, q(editor, ".bounds .reset"));
    expect(config.parameters[0]).toEqual({ chemistry: "kh", source: KH });
    // Nothing happens for a chemistry that is not followed
    editor._color("zz", 0, "#000000");
    editor._reset("zz");
    expect(editor._config.parameters).toHaveLength(1);
    editor.remove();
  });

  it("says when the bounds are not in order", async () => {
    const editor: any = await makeEditor(
      conf({
        parameters: [{ chemistry: "kh", source: KH, ranges: [9, 7, 8, 10] }],
      }),
    );
    expect(q(editor, ".bounds.invalid")).toBeTruthy();
    expect(q(editor, ".bounds.note").textContent).toContain("lowest");
    editor.remove();
  });

  it("starts from nothing for a light reading, which has no usual band", async () => {
    const editor: any = await makeEditor(
      conf({ parameters: [{ chemistry: "par", source: KH }] }),
    );
    const input = q(editor, ".bounds input[type=number]");
    expect(input.value).toBe("");
    const pending = nextConfig(editor);
    input.value = "50";
    input.dispatchEvent(new Event("input"));
    expect((await pending).parameters[0].ranges).toEqual([50, 0, 0, 0]);
    editor.remove();
  });
});
