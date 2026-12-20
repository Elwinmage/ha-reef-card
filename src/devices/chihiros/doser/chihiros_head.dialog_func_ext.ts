/**
 * Dialog builders of a Chihiros head ("extend" views of chihiros.dialogs.ts).
 *
 * - head_configuration: the ReefDose schedule editor, fed and saved through
 *   reeftank (ChihirosHead.schedule_editor()).
 * - add_supplement: the preview of the supplement picked in the catalog, as
 *   on the Reefdoser EVO.
 * - set_container_volume / edit_container: the sizes the supplement is sold
 *   in, one button each: the container size of the head's integration is set
 *   and the bottle marked refilled (full).
 */
import supplements_list from "../../redsea/rsdose/supplements";
import * as rsdose from "../../redsea/rsdose/dose_head.dialog_func_ext";
import { add_supplement as evo_add_supplement } from "../../aquamedic/evodoser/evo_head.dialog_func_ext";
import { MyElement } from "../../../base/element";

export function head_configuration(elt, hass, shadowRoot) {
  rsdose.head_configuration(elt, hass, shadowRoot);
}

export function add_supplement(elt, hass, shadowRoot) {
  evo_add_supplement(elt, hass, shadowRoot);
}

/** "500mL", "1L"... */
export function size_label(size: number): string {
  return size >= 1000 ? size / 1000 + "L" : size + "mL";
}

/** One button per size of the supplement of the head. */
export function set_container_volume(elt, hass, shadowRoot) {
  supplements_list.ensure_loaded(hass);
  const uid = elt.device.get_entity("supplement")?.attributes?.supplement?.uid;
  const supplement = supplements_list.get_supplement_from_uid(uid);
  const container = shadowRoot.querySelector("#dialog-content");
  shadowRoot.querySelector("#container-sizes")?.remove();
  if (!supplement?.sizes?.length || !container) return;
  const div = document.createElement("div");
  div.id = "container-sizes";
  const color = "rgb(" + elt.device.config.color + ")";
  for (const size of supplement.sizes) {
    const conf = {
      label: size_label(size),
      type: "common-button",
      stateObj: null,
      tap_action: [
        {
          domain: "number",
          action: "set_value",
          data: { entity_id: "save_initial_container_volume", value: size },
        },
        {
          domain: "button",
          action: "press",
          data: { entity_id: "pump_container_refilled" },
        },
      ],
      css: {
        display: "inline-block",
        border: "1px solid gray",
        "border-radius": "15px",
        "padding-left": "10px",
        "padding-right": "10px",
        "margin-bottom": "20px",
        "background-color": color,
        color: "white",
      },
      "elt.css": { "background-color": color, color: "white" },
    };
    div.appendChild(MyElement.create_element(hass, conf, elt.device));
  }
  container.appendChild(div);
}

export function edit_container(elt, hass, shadowRoot) {
  set_container_volume(elt, hass, shadowRoot);
}
