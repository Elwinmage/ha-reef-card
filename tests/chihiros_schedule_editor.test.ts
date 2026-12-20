// The ReefDose schedule editor fed and saved by another head (Chihiros,
// through reeftank): its own program types, no speed, its own save.

import { afterEach, describe, expect, it, vi } from "vitest";
import { head_configuration } from "../src/devices/redsea/rsdose/dose_head.dialog_func_ext";
import type { ScheduleEditor } from "../src/devices/redsea/rsdose/dose_head.dialog_func_ext";
import {
  add_supplement,
  edit_container,
  head_configuration as chihiros_head_configuration,
  set_container_volume,
  size_label,
} from "../src/devices/chihiros/doser/chihiros_head.dialog_func_ext";
import supplements_list from "../src/devices/redsea/rsdose/supplements";
import { run_action } from "../src/devices/actions";

class StubButton extends HTMLElement {
  hass: any = null;
  device: any = null;
  conf: any = null;
  evaluate(expr: string): string {
    return String(expr);
  }
  _load_subelements() {}
}
if (!customElements.get("common-button"))
  customElements.define("common-button", StubButton);
if (!customElements.get("click-image"))
  customElements.define(
    "click-image",
    class extends HTMLElement {
      hass: any = null;
      setConfig(_c: any) {}
    },
  );

function makeShadowRoot() {
  const host = document.createElement("div");
  host.innerHTML = `<div id="dialog-content"></div>`;
  (host as any).createElement = (tag: string) => document.createElement(tag);
  return host as any;
}

function makeEditor(over: Partial<ScheduleEditor> = {}): ScheduleEditor {
  return {
    schedule: {
      type: "timer",
      dd: 5,
      days: [1, 3],
      intervals: [
        { st: 480, volume: 2 },
        { st: 1200, volume: 3 },
      ],
    },
    daily_dose: 5,
    types: ["single", "hourly", "timer", "custom"],
    minutes: ["0", "5", "15"],
    timer_max: 2,
    custom_max: 1,
    hourly_min_dd: 4.8,
    save: vi.fn(async () => undefined),
    ...over,
  };
}

function makeElt(editor: ScheduleEditor) {
  const device = {
    config: { id: 1, color: "0,0,0" },
    bundle: false,
    schedule_editor: () => editor,
    get_entity: () => null,
  };
  return { device };
}

function build(editor: ScheduleEditor, saved: any = null) {
  const sr = makeShadowRoot();
  const hass = { callService: vi.fn() };
  const elt = makeElt(editor);
  head_configuration(elt, hass, sr, saved);
  const content = sr.querySelector("#dialog-content");
  const save = Array.from(content.querySelectorAll("button")).find(
    (b: any) =>
      b.innerHTML === "Save schedule" ||
      (b.style.width === "100%" && b.type === "button"),
  ) as HTMLButtonElement;
  return { sr, hass, content, save, elt };
}

const saveButton = (content: Element) =>
  Array.from(content.querySelectorAll("button"))
    .filter((b: any) => b.type === "button")
    .pop() as HTMLButtonElement;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("schedule editor of a head that is not a ReefDose one", () => {
  it("offers its own types, no speed, its own intervals", () => {
    const editor = makeEditor();
    const { content } = build(editor);
    const types = [...content.querySelectorAll("#schedule_1 option")].map(
      (o: any) => o.value,
    );
    expect(types).toEqual(editor.types);
    expect(content.querySelector("[id^=speed_]")).toBeNull();
    expect((content.querySelector("#volume_0") as HTMLInputElement).value).toBe(
      "2",
    );
    expect((content.querySelector("#volume_1") as HTMLInputElement).value).toBe(
      "3",
    );
  });

  it("stops adding intervals at the most the head takes", () => {
    const { content } = build(makeEditor());
    const add = [...content.querySelectorAll("button")].find(
      (b: any) => b.innerHTML === "+",
    ) as HTMLButtonElement;
    add.click();
    expect(content.querySelectorAll(".interval")).toHaveLength(2);
    // A custom program takes one period
    const custom = build(makeEditor(), {
      type: "custom",
      intervals: [{ st: 0, end: 120, nd: 2 }],
    });
    const addCustom = [...custom.content.querySelectorAll("button")].find(
      (b: any) => b.innerHTML === "+",
    ) as HTMLButtonElement;
    addCustom.click();
    expect(custom.content.querySelectorAll(".interval")).toHaveLength(1);
    expect(custom.content.querySelector("[id^=speed_]")).toBeNull();
  });

  it("starts from the first type when the head has no program", () => {
    const { content } = build(
      makeEditor({ schedule: null, types: ["single", "timer"] }),
    );
    expect(
      (content.querySelector("#schedule_1") as HTMLSelectElement).value,
    ).toBe("single");
    expect(content.querySelector("#hour_1")).not.toBeNull();
    expect(content.querySelector("#speed_1")).toBeNull();
  });

  it("offers its own minutes for 24 hours", () => {
    const { content } = build(
      makeEditor({ schedule: { type: "hourly", dd: 24, min: 15 } }),
    );
    const minutes = [...content.querySelectorAll("#min_1 option")].map(
      (o: any) => o.value,
    );
    expect(minutes).toEqual(["0", "5", "15"]);
    expect((content.querySelector("#min_1") as HTMLSelectElement).value).toBe(
      "15",
    );
    expect(content.querySelector("#speed_1")).toBeNull();
  });

  it("saves through the head, then follows it again", async () => {
    const editor = makeEditor({
      schedule: { type: "single", dd: 6, time: 540, days: [1] },
      daily_dose: 6,
    });
    const { sr, content } = build(editor);
    const events: any[] = [];
    sr.addEventListener("hass-notification", (e: any) =>
      events.push(e.detail.message),
    );
    saveButton(content).click();
    await Promise.resolve();
    await Promise.resolve();
    expect(editor.save).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ type: "single", dd: 6, time: 540, days: [1] }),
    );
    expect(events).toHaveLength(1);
    expect(
      (content.querySelector("#schedule") as HTMLElement).dataset.dirty,
    ).toBe("false");
  });

  it("tells when the head refuses the program", async () => {
    const editor = makeEditor({
      schedule: { type: "single", dd: 6, time: 540 },
      save: vi.fn(async () => {
        throw new Error("too small");
      }),
    });
    const { sr, content } = build(editor);
    const events: any[] = [];
    sr.addEventListener("hass-notification", (e: any) =>
      events.push(e.detail.message),
    );
    saveButton(content).click();
    await new Promise((r) => setTimeout(r, 0));
    expect(events[0]).toContain("too small");
    const silent = makeEditor({
      schedule: { type: "single", dd: 6, time: 540 },
      save: vi.fn(() => Promise.reject(undefined)),
    });
    const other = build(silent);
    const messages: any[] = [];
    other.sr.addEventListener("hass-notification", (e: any) =>
      messages.push(e.detail.message),
    );
    saveButton(other.content).click();
    await new Promise((r) => setTimeout(r, 0));
    expect(messages).toHaveLength(1);
  });

  it("keeps its own smallest daily dose for 24 hours", () => {
    const editor = makeEditor({
      schedule: { type: "hourly", dd: 4.8, min: 0 },
    });
    const { content } = build(editor);
    (content.querySelector("#dailydose") as HTMLInputElement).value = "4.8";
    saveButton(content).click();
    expect(editor.save).toHaveBeenCalled();
  });

  it("saves timer and custom programs without speed", () => {
    const editor = makeEditor();
    const { content } = build(editor);
    saveButton(content).click();
    expect(editor.save).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        type: "timer",
        intervals: [
          { st: 480, volume: 2, mode: undefined },
          { st: 1200, volume: 3, mode: undefined },
        ],
      }),
    );
    const custom = makeEditor();
    const c = build(custom, {
      type: "custom",
      intervals: [{ st: 0, end: 120, nd: 2 }],
    });
    saveButton(c.content).click();
    expect(custom.save).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        type: "custom",
        intervals: [{ st: 0, end: 120, nd: 2, mode: undefined }],
      }),
    );
  });
});

describe("dialog builders of a Chihiros head", () => {
  const SUPPLEMENT = { uid: "kh", fullname: "Brand - KH", sizes: [500, 1000] };

  function makeHeadElt(uid = "kh") {
    const entities: Record<string, any> = {
      supplement: {
        entity_id: "select.s",
        attributes: { supplement: { uid } },
      },
      supplements: { entity_id: "select.s", state: "none" },
    };
    return {
      device: {
        config: { id: 1, color: "1,2,3" },
        get_entity: (k: string) => entities[k] ?? null,
        schedule_editor: () =>
          makeEditor({ schedule: { type: "single", dd: 1, time: 0 } }),
        bundle: false,
        is_on: () => true,
      },
    };
  }

  it("offers the sizes of the supplement, each setting the bottle and refilling it", () => {
    vi.spyOn(supplements_list, "ensure_loaded").mockResolvedValue();
    vi.spyOn(supplements_list, "get_supplement_from_uid").mockReturnValue(
      SUPPLEMENT as any,
    );
    const sr = makeShadowRoot();
    set_container_volume(makeHeadElt(), {}, sr);
    const buttons = sr.querySelectorAll("#container-sizes common-button");
    expect(buttons).toHaveLength(2);
    // Built again: one block only
    edit_container(makeHeadElt(), {}, sr);
    expect(sr.querySelectorAll("#container-sizes")).toHaveLength(1);
    expect(size_label(500)).toBe("500mL");
    expect(size_label(1500)).toBe("1.5L");
  });

  it("offers nothing without sizes, or without a place to put them", () => {
    vi.spyOn(supplements_list, "ensure_loaded").mockResolvedValue();
    const lookup = vi
      .spyOn(supplements_list, "get_supplement_from_uid")
      .mockReturnValue(null);
    const sr = makeShadowRoot();
    set_container_volume(makeHeadElt("x"), {}, sr);
    expect(sr.querySelector("#container-sizes")).toBeNull();
    lookup.mockReturnValue(SUPPLEMENT as any);
    const bare = document.createElement("div") as any;
    set_container_volume(makeHeadElt(), {}, bare);
    expect(bare.querySelector("#container-sizes")).toBeNull();
    const noEntity = {
      device: { config: { id: 1 }, get_entity: () => null, is_on: () => true },
    };
    set_container_volume(noEntity, {}, makeShadowRoot());
  });

  it("builds the editor and the supplement preview", () => {
    const sr = makeShadowRoot();
    chihiros_head_configuration(makeHeadElt(), {}, sr);
    expect(sr.querySelector("#schedule")).not.toBeNull();
    // "none" picked: no preview
    add_supplement(makeHeadElt(), {}, sr);
    expect(sr.querySelector("#add-supplement")).toBeNull();
    // Registered for the dialogs
    run_action(
      "chihiros_head_dialog_func_ext",
      "head_configuration",
      makeHeadElt(),
      {},
      makeShadowRoot(),
    );
  });
});
