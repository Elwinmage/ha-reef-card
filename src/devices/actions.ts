/**
 * Specific dialog box action registery
 */

import * as dose_head_dialog_func_ext from "./redsea/rsdose/dose_head.dialog_func_ext";
import {
  add_supplement as evo_add_supplement,
  edit_container as evo_edit_container,
  head_configuration as evo_head_configuration,
  set_container_volume as evo_set_container_volume,
} from "./aquamedic/evodoser/evo_head.dialog_func_ext";
import {
  add_supplement as chihiros_add_supplement,
  edit_container as chihiros_edit_container,
  head_configuration as chihiros_head_configuration,
  set_container_volume as chihiros_set_container_volume,
} from "./chihiros/doser/chihiros_head.dialog_func_ext";
import * as rsrun_pump_dialog_func_ext from "./redsea/rsrun/rsrun_pump.dialog_func_ext";
import { maintenance_tasks } from "./redsea/maintenance/maintenance.dialog_func_ext";
import { messages_history } from "./messages_history.dialog_func_ext";
import { dose_history } from "./redsea/rsdose/dose_history.dialog_func_ext";
import { measurement_history } from "./redsea/rsdose/measurement_history.dialog_func_ext";
import {
  probe_calibration_ec,
  probe_calibration_ph,
} from "./redsea/rscontrol/rscontrol.dialog_func_ext";

export const actionRegistry: Record<
  string,
  Record<string, (...args: unknown[]) => unknown>
> = {
  dose_head_dialog_func_ext,
  // Only the dialog builders: the module also exports its helpers
  evo_head_dialog_func_ext: {
    head_configuration: evo_head_configuration,
    add_supplement: evo_add_supplement,
    set_container_volume: evo_set_container_volume,
    edit_container: evo_edit_container,
  },
  // Only the dialog builders: the module also exports its helpers
  chihiros_head_dialog_func_ext: {
    head_configuration: chihiros_head_configuration,
    add_supplement: chihiros_add_supplement,
    set_container_volume: chihiros_set_container_volume,
    edit_container: chihiros_edit_container,
  },
  rsrun_pump_dialog_func_ext,
  // Only the dialog builders: the module also exports its helpers
  rscontrol_dialog_func_ext: { probe_calibration_ec, probe_calibration_ph },
  maintenance_dialog_func_ext: { maintenance_tasks },
  messages_dialog_func_ext: { messages_history },
  dose_history_dialog_func_ext: { dose_history },
  measurement_history_dialog_func_ext: {
    regulation_history: measurement_history,
  },
};

export function run_action(module: string, fname: string, ...args: any[]) {
  const fn = actionRegistry[module]?.[fname];

  if (typeof fn !== "function") {
    console.warn(`Action ${module}.${fname} introuvable`);
    return;
  }

  return fn(...args);
}
