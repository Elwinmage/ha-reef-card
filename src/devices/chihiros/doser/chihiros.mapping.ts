/**
 * Chihiros dosing pump views (2 and 4 heads): the Reefdoser EVO layout.
 *
 * The pump picture fills the top of the box; under it, one bottle per head,
 * linked to the pins of its head by a tube of the head colour, and the queue
 * of the doses still to come today on the right. The geometry is the EVO's
 * (see evodoser.mapping.ts): only the points measured on the pictures and the
 * elements of a head change.
 *
 * The pump is driven by the chihiros integration (TheMicDiet/chihiros-led-
 * control), left unchanged: reeftank maps its entities head by head (the
 * `doser_heads` sensor) and adds what the card needs and the pump has not
 * (the supplement of a head, the assisted dosing, the maintenance tasks).
 * The head elements use the names of the ReefDose head (see the aliases in
 * chihiros_doser.ts).
 */
import {
  EvoModel,
  evo_config,
  evo_font,
} from "../../aquamedic/evodoser/evodoser.mapping";
import {
  CHIHIROS_DOSER2_MODEL,
  CHIHIROS_DOSER4_MODEL,
} from "../../../utils/constants";

/**
 * Elements of a head: the bottle (named after the liquid of the head), its
 * level and the days it lasts, the circle of the day (dosed today / daily
 * dose), and the manual dose of the head.
 */
function head_elements(model: EvoModel) {
  return {
    supplement: {
      name: "supplement",
      label: "${stateObj.attributes.supplement.name}",
      type: "common-sensor",
      put_in: "supplement_info",
      css: {
        position: "absolute",
        width: "80%",
        top: "30%",
        left: "12%",
        "text-align": "center",
        color: "white",
        "background-color": "rgba(0,0,0,0)",
      },
    },
    supplement_bottle: {
      name: "supplement_bottle",
      label: null,
      type: "common-button",
      put_in: "supplement",
      stateObj: null,
      css: {
        display: "block",
        width: "100%",
        height: "100%",
        position: "absolute",
        "background-color": "rgba(0,80,120,0)",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "edit_container" },
      },
    },
    auto_dosed_today: {
      name: "auto_dosed_today",
      target: "daily_dose",
      put_in: "pump_state_labels",
      class: "scheduler_label_middle",
      type: "common-sensor-target",
      css: {
        "text-align": "center",
        color: "white",
        "grid-column": "1",
        "grid-row": "2",
        "font-weight": "bold",
        "font-size": evo_font(model, 1.2),
        "margin-top": "0",
      },
    },
    // Along the left side of the bottle, like on the ReefDose: the content
    // against the size of the container, both kept by the integration
    container_volume: {
      name: "container_volume",
      target: "save_initial_container_volume",
      type: "progress-bar",
      class: "pg-container",
      put_in: "supplement",
      // Unknown until the integration has seen the head dose for a day
      label:
        "${isNaN(entity.remaining_days.state) ? '' : entity.remaining_days.state + ' ' + i18n._('days_left')}",
      disabled_if:
        "!${entity.save_initial_container_volume.state} || ${entity.save_initial_container_volume.state}==0",
      css: {
        position: "absolute",
        transform: "rotate(-90deg)",
        "transform-origin": "center",
        top: "62%",
        left: "-95%",
        width: "200%",
      },
    },
    auto_dosed_today_circle: {
      name: "auto_dosed_today",
      target: "daily_dose",
      type: "progress-circle",
      class: "today_dosing",
      put_in: "pump_state_labels",
      no_value: true,
      css: {
        position: "absolute",
        top: "-23%",
        left: "-23%",
        "aspect-ratio": "1/1",
        width: "140%",
      },
    },
    schedule_enabled: {
      alpha: 0,
      name: "schedule_enabled",
      master: true,
      type: "common-switch",
      class: "pump_state_head",
      style: "button",
      // Over the circle (placed by each head, see chihiros_config)
      css: {
        position: "absolute",
        "aspect-ratio": "1/1",
        "border-radius": "50%",
      },
      hold_action: {
        enabled: true,
        domain: "switch",
        action: "toggle",
        data: "default",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "head_configuration" },
      },
    },
    // Manual dose of the head (the volume set in the dialog)
    manual_dose: {
      name: "manual_dose",
      type: "common-button",
      icon: "mdi:cup-water",
      label: false,
      stateObj: null,
      css: {
        position: "absolute",
        "aspect-ratio": "1/1",
        "border-radius": "50%",
        "background-color": "$DEVICE-COLOR-ALPHA$",
        color: "white",
        "text-align": "center",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "manual_dose" },
      },
    },
  };
}

/**
 * Configuration of a Chihiros dosing pump view: the EVO one, without its
 * power switch and faults (the pump has none), with the Chihiros heads.
 * @param model: the model
 */
export function chihiros_config(model: EvoModel) {
  const config: any = evo_config(model);
  delete config.elements.power;
  delete config.elements.faults;
  config.heads.common.elements = head_elements(model);
  for (let index = 0; index < model.heads.length; index++) {
    const head = config.heads["head_" + (index + 1)];
    // The manual dose where the EVO puts its manual run
    const { manual_run, ...elements } = head.elements;
    head.elements = {
      ...elements,
      manual_dose: { css: { ...manual_run.css } },
    };
  }
  return config;
}

/**
 * Chihiros dosing pump, 4 heads: the picture (584 × 223), four rotors in a
 * row, two pins under each.
 */
export const CHIHIROS4: EvoModel = {
  model: CHIHIROS_DOSER4_MODEL,
  image: new URL("../../../img/chihiros/chihiros-doser4.png", import.meta.url),
  ratio: 223 / 584,
  box: 1.0,
  width: 88,
  left: 0,
  top: 4,
  rotor_size: 19,
  bottle_width: 62,
  bottle_top: 47,
  heads: [
    { rotor: [11.1, 30.5], suction: [6.2, 98.0], outlet: [15.0, 98.0] },
    { rotor: [36.8, 30.5], suction: [33.4, 98.0], outlet: [42.9, 98.0] },
    { rotor: [62.6, 30.0], suction: [58.4, 98.0], outlet: [65.9, 98.0] },
    { rotor: [88.4, 30.5], suction: [83.8, 98.0], outlet: [92.1, 98.0] },
  ],
};

/** Chihiros dosing pump, 2 heads: the picture (280 × 221). */
export const CHIHIROS2: EvoModel = {
  model: CHIHIROS_DOSER2_MODEL,
  image: new URL("../../../img/chihiros/chihiros-doser2.png", import.meta.url),
  ratio: 221 / 280,
  box: 1.0,
  width: 46,
  left: 21,
  top: 4,
  rotor_size: 40,
  bottle_width: 30,
  bottle_top: 48,
  heads: [
    { rotor: [23.2, 30.4], suction: [13.0, 98.0], outlet: [31.2, 98.0] },
    { rotor: [75.7, 30.8], suction: [66.2, 98.0], outlet: [83.6, 98.0] },
  ],
};

export const config4 = chihiros_config(CHIHIROS4);
export const config2 = chihiros_config(CHIHIROS2);
