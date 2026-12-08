/**
 * Dialog contents of a Reefdoser EVO head built at run time.
 *
 * - head_configuration: the dose table of the channel (up to 24 doses, a
 *   time and a whole number of mL each), saved with the
 *   `aquamedic.set_doser_schedule` action;
 * - add_supplement / set_container_volume / edit_container: those of the
 *   ReefDose, without what needs a supplement the doser itself would know
 *   (the EVO has no "other" supplement: the catalog is the list).
 */
import * as rsdose from "../../redsea/rsdose/dose_head.dialog_func_ext";
import i18n from "../../../translations/myi18n";

/** Doses a channel holds at most (24 slots of the pump table). */
export const MAX_DOSES = 24;
/** Largest dose the table stores (uint16), in mL. */
export const MAX_DOSE_ML = 65535;

/** A dose of the table: minutes since midnight, whole mL. */
export interface EvoDose {
  time: number;
  amount_ml: number;
}

/** "HH:MM" of minutes since midnight. */
export function to_hhmm(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  return String(hour).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
}

/** Minutes since midnight of "HH:MM", null when it is not a time. */
export function from_hhmm(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(value ?? "");
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

/**
 * Check the doses typed in the form.
 * @return the doses sorted by time, or the translation key of the problem
 */
export function check_doses(doses: EvoDose[]): EvoDose[] | string {
  if (doses.length > MAX_DOSES) return "evo_too_many_doses";
  for (const dose of doses) {
    if (
      !Number.isInteger(dose.amount_ml) ||
      dose.amount_ml < 1 ||
      dose.amount_ml > MAX_DOSE_ML
    ) {
      return "evo_bad_amount";
    }
  }
  const sorted = [...doses].sort((a, b) => a.time - b.time);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].time === sorted[i - 1].time) return "evo_same_time";
  }
  return sorted;
}

function notify(shadowRoot, message: string) {
  shadowRoot.dispatchEvent(
    new CustomEvent("hass-notification", {
      bubbles: true,
      composed: true,
      detail: { message },
    }),
  );
}

/** One row of the table: time, amount, delete. */
function dose_row(dose: EvoDose, form, on_change: () => void) {
  const row = document.createElement("div");
  row.className = "interval evo_dose";
  const time = document.createElement("input");
  time.type = "time";
  time.className = "evo_time";
  time.value = to_hhmm(dose.time);
  const amount = document.createElement("input");
  amount.type = "number";
  amount.className = "evo_amount";
  amount.min = "1";
  amount.max = String(MAX_DOSE_ML);
  amount.step = "1";
  amount.value = String(dose.amount_ml);
  const unit = document.createElement("span");
  unit.innerHTML = "mL";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "evo_remove";
  remove.innerHTML = "✕";
  remove.style.cssText = "padding:4px 10px;flex:0 0 auto";
  remove.addEventListener("click", (e: Event) => {
    e.preventDefault();
    row.remove();
    form.dataset.dirty = "true";
    on_change();
  });
  time.addEventListener("change", on_change);
  amount.addEventListener("input", on_change);
  // One field per cell: the row wraps on a narrow card (see .interval)
  const time_cell = document.createElement("div");
  time_cell.appendChild(time);
  const amount_cell = document.createElement("div");
  amount.style.width = "4.5em";
  amount_cell.append(amount, unit);
  row.append(time_cell, amount_cell, remove);
  return row;
}

/** The doses typed in the form, in the order of the rows. */
export function read_doses(form): EvoDose[] {
  const doses: EvoDose[] = [];
  for (const row of form.querySelectorAll(".evo_dose")) {
    const time = from_hhmm(row.querySelector(".evo_time").value);
    const amount = Number(row.querySelector(".evo_amount").value);
    if (time !== null) {
      doses.push({ time, amount_ml: amount });
    }
  }
  return doses;
}

/**
 * Dose table of the head. Called back on every hass update (re_render): the
 * form follows the pump as long as the user has not started editing it.
 */
export function head_configuration(elt, hass, shadowRoot) {
  const schedule_state = elt.device.get_entity("schedule_head");
  if (!schedule_state) return;
  const schedule: EvoDose[] = (schedule_state.attributes?.schedule ?? []).map(
    (d) => ({ time: Number(d.time), amount_ml: Number(d.amount_ml) }),
  );
  const snapshot = JSON.stringify(schedule);
  const previous = shadowRoot.querySelector("#evo_schedule");
  if (
    previous &&
    (previous.dataset.snapshot === snapshot ||
      previous.dataset.dirty === "true" ||
      previous.contains(shadowRoot.activeElement))
  ) {
    return;
  }

  const form = document.createElement("form");
  form.className = "schedule";
  form.id = "evo_schedule";
  form.dataset.snapshot = snapshot;
  form.dataset.dirty = "false";
  const mark_dirty = () => {
    form.dataset.dirty = "true";
  };
  form.addEventListener("input", mark_dirty);
  form.addEventListener("change", mark_dirty);

  const title = document.createElement("p");
  title.className = "schedule_header";
  title.innerHTML = i18n._("evo_dose_table");
  form.appendChild(title);

  const rows = document.createElement("div");
  const total = document.createElement("p");
  total.className = "evo_total";
  const update_total = () => {
    const doses = read_doses(form);
    const volume = doses.reduce((sum, d) => sum + (d.amount_ml || 0), 0);
    total.innerHTML =
      doses.length + " " + i18n._("doses") + " — " + volume + " mL";
    add.disabled = doses.length >= MAX_DOSES;
  };
  for (const dose of schedule) {
    rows.appendChild(dose_row(dose, form, update_total));
  }
  form.appendChild(rows);

  const add = document.createElement("button");
  add.type = "button";
  add.innerHTML = "+";
  add.style.width = "100%";
  add.addEventListener("click", (e: Event) => {
    e.preventDefault();
    const doses = read_doses(form);
    // One hour after the last dose, or 8:00 for the first one
    const last = doses.length ? doses[doses.length - 1].time : 7 * 60;
    rows.appendChild(
      dose_row({ time: (last + 60) % 1440, amount_ml: 1 }, form, update_total),
    );
    form.dataset.dirty = "true";
    update_total();
  });
  form.appendChild(add);
  form.appendChild(total);
  update_total();

  const save = document.createElement("button");
  save.type = "button";
  save.innerHTML = i18n._("save_schedule");
  save.style.width = "100%";
  save.addEventListener("click", (e: Event) => {
    e.preventDefault();
    const checked = check_doses(read_doses(form));
    if (typeof checked === "string") {
      notify(shadowRoot, i18n._(checked));
      return;
    }
    Promise.resolve(
      hass.callService("aquamedic", "set_doser_schedule", {
        entity_id: schedule_state.entity_id,
        doses: checked.map((d) => ({
          time: to_hhmm(d.time),
          amount_ml: d.amount_ml,
        })),
      }),
    )
      .then(() => {
        // Saved: the form follows the pump again
        form.dataset.dirty = "false";
        notify(shadowRoot, i18n._("schedule_saved"));
      })
      .catch((error) => {
        notify(shadowRoot, String(error?.message ?? error));
      });
  });
  form.appendChild(save);

  const container = shadowRoot.querySelector("#dialog-content");
  if (previous && previous.parentNode === container) {
    previous.replaceWith(form);
  } else {
    previous?.remove();
    container.appendChild(form);
  }
}

/** Preview of the supplement picked in the catalog, nothing for "none". */
export function add_supplement(elt, hass, shadowRoot) {
  if (elt.device.get_entity("supplements")?.state === "none") {
    shadowRoot.querySelector("#add-supplement")?.remove();
    return;
  }
  rsdose.add_supplement(elt, hass, shadowRoot);
}

/** The sizes the supplement is sold in, one button each. */
export function set_container_volume(elt, hass, shadowRoot) {
  rsdose.set_container_volume(elt, hass, shadowRoot);
}

/** Same as set_container_volume: the name comes from the catalog. */
export function edit_container(elt, hass, shadowRoot) {
  rsdose.set_container_volume(elt, hass, shadowRoot);
}
