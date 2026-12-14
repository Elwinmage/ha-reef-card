// Notification shown once a button row of a dialog has been pressed
// (record, apply or dismiss of the assisted dosing)

import { describe, expect, it, vi } from "vitest";
import { Dialog } from "../src/base/dialog";
import {
  brine_content,
  dialogs_regulation,
} from "../src/devices/redsea/rsdose/regulation.dialogs";
import "../src/base/index";

vi.mock("../src/utils/actions", () => ({ run_action: vi.fn() }));

const TAG = "stub-dialog-press";
if (!customElements.get(TAG))
  customElements.define(TAG, class extends Dialog {});

class RowsCard extends HTMLElement {
  config: any = null;
  hass: any = null;
  device: any = null;
  setConfig(c: any) {
    this.config = c;
  }
}
const CARD = "stub-rows-card-press";
if (!customElements.get(CARD)) customElements.define(CARD, RowsCard);

function makeDialog(callService: any) {
  const dlg: any = document.createElement(TAG);
  const root = document.createElement("div");
  root.innerHTML = `<div id="dialog-content"></div>`;
  document.body.appendChild(root);
  dlg._shadowRoot = root;
  dlg._hass = { states: {}, callService };
  dlg.elts = [];
  dlg.live_contents = [];
  dlg.elt = {
    device: { config: {} },
    get_entity: (k: string) => ({ entity_id: `button.${k}` }),
    evaluate: (s: string) => s.replace(/\$\{|\}/g, "").toUpperCase(),
  };
  return { dlg, root };
}

function render(dlg: any) {
  dlg._render_content({
    view: CARD,
    conf: {
      type: "entities",
      entities: [
        { entity: "rec", press_message: "${recorded}" },
        { entity: "other" },
        { type: "divider" },
      ],
    },
  });
  return dlg.elts[dlg.elts.length - 1];
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("Dialog press messages", () => {
  it("takes the message out of the row given to Home Assistant", () => {
    const { dlg } = makeDialog(vi.fn());
    const card = render(dlg);
    expect(card.config.entities[0]).toEqual({ entity: "button.rec" });
    expect(card._press_messages).toEqual({ "button.rec": "RECORDED" });
  });

  it("notifies once the press is carried out", async () => {
    const call = vi.fn().mockResolvedValue(undefined);
    const { dlg, root } = makeDialog(call);
    const seen: string[] = [];
    root.addEventListener("hass-notification", (e: any) =>
      seen.push(e.detail.message),
    );
    const card = render(dlg);
    await card.hass.callService("button", "press", {
      entity_id: "button.rec",
    });
    await flush();
    expect(call).toHaveBeenCalledWith("button", "press", {
      entity_id: "button.rec",
    });
    expect(seen).toEqual(["RECORDED"]);
  });

  it("stays silent for other calls and failed presses", async () => {
    const call = vi.fn().mockResolvedValue(undefined);
    const { dlg, root } = makeDialog(call);
    const seen: string[] = [];
    root.addEventListener("hass-notification", (e: any) =>
      seen.push(e.detail.message),
    );
    const card = render(dlg);
    card.hass.callService("button", "press", { entity_id: "button.other" });
    card.hass.callService("button", "press");
    card.hass.callService("number", "set_value", { entity_id: "button.rec" });
    call.mockRejectedValueOnce(new Error("refused"));
    card.hass.callService("button", "press", { entity_id: "button.rec" });
    await flush();
    expect(seen).toEqual([]);
  });

  it("keeps the wrapper when Home Assistant updates and rows are rebuilt", () => {
    const { dlg } = makeDialog(vi.fn());
    const card = render(dlg);
    const hass = { states: {}, callService: vi.fn() };
    dlg.to_render = null;
    dlg.hass = hass;
    expect(card.hass).not.toBe(hass);
    expect(card.hass.states).toBe(hass.states);
    // Rows rebuilt: the messages are taken again
    dlg.live_contents[0].ids = "";
    dlg._refresh_live_contents();
    expect(card._press_messages).toEqual({ "button.rec": "RECORDED" });
  });

  it("gives Home Assistant as is without messages", () => {
    const { dlg } = makeDialog(vi.fn());
    expect(dlg._hass_for({})).toBe(dlg._hass);
    expect(dlg._hass_for(null)).toBe(dlg._hass);
    dlg._hass = { states: {} };
    expect(dlg._hass_for({ _press_messages: { a: "b" } })).toBe(dlg._hass);
  });

  it("ignores cards without rows and rows without entity", () => {
    expect(Dialog.extract_press_messages({ entity: "x" })).toBeNull();
    expect(Dialog.extract_press_messages(null)).toBeNull();
    const conf = { entities: ["button.a", { press_message: "m" }] };
    expect(Dialog.extract_press_messages(conf)).toBeNull();
    expect(conf.entities[1]).toEqual({});
  });
});

describe("assisted dosing buttons", () => {
  const rows = (items: any[]) =>
    items.flatMap((c: any) => c.conf?.entities ?? []);

  it("confirm record, apply and dismiss", () => {
    const by_entity = Object.fromEntries(
      rows(dialogs_regulation.regulation_assisted.content).map((r: any) => [
        r.entity,
        r.press_message,
      ]),
    );
    expect(by_entity.regulation_record).toContain("regulation_recorded");
    expect(by_entity.regulation_apply).toContain("regulation_applied");
    expect(by_entity.regulation_dismiss).toContain("regulation_dismissed");
    const brine = rows(brine_content).find(
      (r: any) => r.entity === "regulation_record",
    );
    expect(brine.press_message).toContain("regulation_recorded");
  });
});
