/**
 * Dialogs of the Chihiros dosing pump view.
 *
 * The assisted dosing of a head (reeftank) has the entities of a ReefDose
 * head under the same names: the ReefDose dialogs serve as is. So does the
 * ReefDose schedule editor, which reeftank feeds and sends to the pump
 * whatever its chihiros integration (ChihirosHead.schedule_editor()). The
 * supplement is picked in the catalog (reeftank), as on the Reefdoser EVO;
 * the rest is the pump's own, from the entities of its integration: the
 * manual dose, the container and the calibration wizard (a Home Assistant
 * repair TheMicDiet's integration raises).
 */
import { dialogs_maintenance } from "../../device.dialogs";
import { TRASH_ICON } from "../../../base/ui_images";
import {
  dialogs_regulation,
  regulation_content,
} from "../../redsea/rsdose/regulation.dialogs";

/** Plain entity row named after its entity. */
const row = (entity: string) => ({ entity, name: { type: "entity" } });

const entities = (list: any[]) => ({
  view: "hui-entities-card",
  conf: { type: "entities", entities: list },
});

const divider = { type: "divider" };

const text = (key: string) => ({
  view: "text",
  value: "${i18n._('" + key + "')}",
});

const EXT = "chihiros_head_dialog_func_ext";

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

export const dialogs_chihiros = {
  ...dialogs_maintenance,
  // Assisted dosing of a head (regulation_assisted, regulation_history)
  ...dialogs_regulation,
  config: {
    name: "config",
    title_key: "${i18n._('config')}",
    close_cross: false,
    content: [
      text("chihiros_calibration_text"),
      entities([row("calibrate_pump")]),
    ],
  },
  head_configuration: {
    name: "head_configuration",
    title_key: "${i18n._('head_configuration')}  n°${config.id}",
    close_cross: false,
    content: [
      open_dialog("manual_dose", "mdi:cup-water", "chihiros_manual_dose"),
      // Assisted dosing: the mode, and its dialog
      ...regulation_content,
      entities([row("schedule_enabled")]),
      // Set in the vendor's app: what is shown is an estimate, or nothing yet
      {
        ...text("chihiros_external_text"),
        disabled_if: "!${entity.doser_schedule.attributes.external}",
      },
      // The ReefDose schedule editor, through reeftank. Follows the head: a
      // dose applied from the assisted dosing shows at once
      { view: "extend", extend: EXT, re_render: true },
    ],
  },
  manual_dose: {
    name: "manual_dose",
    title_key: "${i18n._('chihiros_manual_dose')}  n°${config.id}",
    close_cross: true,
    content: [
      text("chihiros_manual_dose_text"),
      entities([
        row("pump_dose_volume"),
        {
          ...row("manual_dose"),
          // The button row says nothing once pressed; a failure is
          // reported by Home Assistant itself
          press_message: "${i18n._('chihiros_manual_dose_sent')}",
        },
      ]),
    ],
  },
  // The supplement, from the catalog (reeftank), as on the Reefdoser EVO
  add_supplement: {
    name: "add_supplement",
    title_key: "${i18n._('dialog_add_supplement_title')} n°${config.id}",
    close_cross: true,
    content: [
      entities([row("supplements")]),
      { view: "extend", extend: EXT, re_render: true },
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
      { view: "extend", extend: EXT },
      entities([
        row("save_initial_container_volume"),
        row("container_volume"),
        row("pump_container_refilled"),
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
      { view: "extend", extend: EXT },
      entities([
        row("supplement"),
        row("save_initial_container_volume"),
        row("container_volume"),
        row("pump_container_refilled"),
        row("remaining_days"),
        divider,
        row("pump_total"),
        row("pump_last_calibration"),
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
          css: { position: "absolute", top: "7%", right: "5%" },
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
        { domain: "redsea_ui", action: "exit-dialog" },
      ],
    },
    cancel: true,
  },
};
