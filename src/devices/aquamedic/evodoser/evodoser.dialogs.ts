/**
 * Dialogs of the Reefdoser EVO view.
 *
 * Same dialogs as the ReefDose where the EVO does the same (supplement,
 * bottle, assisted dosing), its own where it differs: the head configuration
 * (channel schedule, interval, dose table), the manual run of a channel, and
 * the calibration, which the EVO runs for one channel at a time from the pump.
 *
 * The assisted dosing of a channel (ha-aquamedic-component) has the entities
 * of a ReefDose head under the same names: the ReefDose dialogs serve as is.
 */
import { dialogs_maintenance } from "../../device.dialogs";
import {
  dialogs_regulation,
  regulation_content,
} from "../../redsea/rsdose/regulation.dialogs";
import { TRASH_ICON } from "../../../base/ui_images";

/** Plain entity row named after its entity. */
const row = (entity: string) => ({ entity, name: { type: "entity" } });

const entities = (list: any[]) => ({
  view: "hui-entities-card",
  conf: { type: "entities", entities: list },
});

/** A button opening another dialog of the same head. */
function open_dialog(type: string, icon: string, label: string) {
  return {
    view: "common-button",
    conf: {
      type: "common-button",
      stateObj: null,
      icon,
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type, overload_quit: "head_configuration" },
      },
      label: "${i18n._('" + label + "')}",
      class: "dialog_button",
      css: { "margin-bottom": "5px", "text-align": "center" },
      "elt.css": { "background-color": "rgba(0,0,0,0)" },
    },
  };
}

const EXT = "evo_head_dialog_func_ext";

export const dialogs_evodoser = {
  ...dialogs_maintenance,
  // Assisted dosing of a channel (regulation_assisted, regulation_history)
  ...dialogs_regulation,
  config: {
    name: "config",
    title_key: "${i18n._('config')}",
    close_cross: false,
    content: [
      entities([
        row("power"),
        row("stock_alert_days"),
        row("refresh"),
        { type: "divider" },
        row("open_circuit"),
        row("fault_uart"),
      ]),
    ],
  },
  head_configuration: {
    name: "head_configuration",
    title_key: "${i18n._('head_configuration')}  n°${config.id}",
    close_cross: false,
    content: [
      open_dialog("manual_run", "mdi:hand-back-right", "evo_manual_run"),
      open_dialog("evo_calibration", "mdi:cog-outline", "calibration"),
      // Assisted dosing: the mode, and its dialog
      ...regulation_content,
      entities([row("schedule_enabled"), row("interval")]),
      {
        view: "text",
        value: "${i18n._('evo_interval_text')}",
      },
      {
        view: "extend",
        extend: EXT,
        // Follows the pump while the user has not started editing
        re_render: true,
      },
    ],
  },
  manual_run: {
    name: "manual_run",
    title_key: "${i18n._('evo_manual_run')}  n°${config.id}",
    close_cross: true,
    content: [
      {
        view: "text",
        value: "${i18n._('evo_manual_run_text')}",
      },
      entities([row("manual_run")]),
    ],
  },
  evo_calibration: {
    name: "evo_calibration",
    title_key: "${i18n._('calibration')}",
    close_cross: true,
    content: [
      {
        view: "text",
        value: "${i18n._('evo_calibration_text')}",
      },
      entities([
        row("calibration_channel"),
        row("calibration_amount"),
        row("calibration"),
        row("calibration_time"),
      ]),
    ],
  },
  add_supplement: {
    name: "add_supplement",
    title_key: "${i18n._('dialog_add_supplement_title')} n°${config.id}",
    close_cross: true,
    content: [
      entities([row("supplements")]),
      {
        view: "extend",
        extend: EXT,
        re_render: true,
      },
    ],
    validate: {
      label: "${i18n._('next')}",
      class: "dialog_button",
      type: "common-button",
      stateObj: null,
      tap_action: [
        {
          domain: "redsea_ui",
          action: "dialog",
          data: { type: "set_container_volume" },
        },
      ],
    },
  },
  set_container_volume: {
    name: "set_container_volume",
    close_cross: true,
    title_key: "${i18n._('set_container_volume')}",
    content: [
      {
        view: "extend",
        extend: EXT,
      },
      entities([
        row("slm"),
        row("save_initial_container_volume"),
        row("container_volume"),
      ]),
    ],
    validate: {
      label: "${i18n._('next')}",
      class: "dialog_button",
      type: "common-button",
      stateObj: null,
      tap_action: [{ domain: "redsea_ui", action: "exit-dialog" }],
    },
  },
  edit_container: {
    name: "edit_container",
    title_key: "${i18n._('dialog_edit_container')}  n°${config.id}",
    close_cross: false,
    content: [
      {
        view: "extend",
        extend: EXT,
      },
      entities([
        row("supplement"),
        row("slm"),
        row("save_initial_container_volume"),
        row("container_volume"),
        row("remaining_days"),
      ]),
      {
        view: "click-image",
        conf: {
          image: TRASH_ICON,
          type: "click-image",
          stateObj: null,
          tap_action: [
            {
              domain: "redsea_ui",
              action: "dialog",
              data: { type: "delete_container" },
            },
          ],
          css: {
            position: "absolute",
            top: "7%",
            right: "5%",
          },
        },
      },
    ],
  },
  delete_container: {
    name: "delete_container",
    title_key: "${i18n._('dialog_delete_supplement_title')}  n°${config.id}",
    close_cross: false,
    content: [],
    validate: {
      label: "${i18n._('delete')}",
      class: "dialog_button",
      type: "common-button",
      stateObj: null,
      tap_action: [
        {
          domain: "select",
          action: "select_option",
          data: { entity_id: "supplement", option: "none" },
        },
        {
          domain: "redsea_ui",
          action: "exit-dialog",
        },
      ],
    },
    cancel: true,
  },
};
