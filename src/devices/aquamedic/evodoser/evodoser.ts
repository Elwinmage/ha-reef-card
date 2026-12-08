/**
 * Aqua Medic Reefdoser EVO 1 / EVO 3 / EVO 5, drawn like a ReefDose.
 *
 * The pump is one Home Assistant device: the entities of its channels carry
 * a `channel` attribute (ha-aquamedic-component), which puts them on their
 * head. They are filed there under the names of the ReefDose head, so the
 * ReefDose view (RSDose, DoseHead) draws them and its dialogs work. The pump
 * knows nothing of supplements and stock: the integration keeps them.
 */
import { css, CSSResult, html, TemplateResult } from "lit";

import { RSDose } from "../../redsea/rsdose/rsdose";
import { dialogs_device } from "../../device.dialogs";
import { dialogs_evodoser } from "./evodoser.dialogs";
import { am_box_styles } from "../common/am_device";
import { local_time } from "../../redsea/rsled/rsled_program";
import {
  EVO1,
  EVO3,
  EVO5,
  config1,
  config3,
  config5,
} from "./evodoser.mapping";

/**
 * Names of the head entities, from the translation keys of the integration
 * to the ReefDose ones the head elements and dialogs use.
 */
export const EVO_HEAD_ALIASES: Record<string, string[]> = {
  doser_timer: ["schedule_enabled"],
  doser_run: ["manual_run"],
  doser_interval: ["interval"],
  doser_schedule: ["daily_dose", "schedule_head"],
  doser_supplement: ["supplement", "supplements"],
  doser_container_size: ["save_initial_container_volume"],
  doser_container_volume: ["container_volume"],
  doser_stock_monitoring: ["slm"],
  doser_remaining_days: ["remaining_days"],
  doser_dosed_today: ["auto_dosed_today"],
  doser_doses_today: ["doses_today"],
};

// check-entities: uses doser_timer, doser_run, doser_interval, doser_schedule
// check-entities: uses doser_supplement, doser_container_size, doser_container_volume
// check-entities: uses doser_stock_monitoring, doser_remaining_days
// check-entities: uses doser_dosed_today, doser_doses_today

/** Names of the pump entities, besides their translation key. */
export const EVO_DEVICE_ALIASES: Record<string, string[]> = {
  doser_stock_alert_days: ["stock_alert_days"],
};

// check-entities: uses doser_stock_alert_days, power, calibration
// check-entities: uses calibration_channel, calibration_amount, calibration_time
// check-entities: uses open_circuit, fault_uart, refresh

/**
 * Styles of a view whose box is `ratio` times higher than wide.
 *
 * The columns of the heads cover the whole box and overlap the circles of
 * their neighbours: they let the clicks through (the head draws what takes
 * them, see AMEvoHead).
 * @param ratio: height of the box, its width being 1
 */
export function evo_styles(ratio: number): CSSResult[] {
  return [
    ...am_box_styles(ratio),
    css`
      .head,
      .head > * {
        pointer-events: none;
      }
    `,
  ];
}

export class AMEvoDoser extends RSDose {
  static override styles = evo_styles(EVO5.box);

  override head_tag = "aquamedic-evo-head";

  constructor() {
    super();
    this.load_dialogs([dialogs_device, dialogs_evodoser]);
  }

  /**
   * File the entities of the pump: those of a channel on its head (both
   * under their translation key and their ReefDose name), the others on the
   * pump. A head also sees the pump ones (calibration, power...).
   */
  override _populate_entities(): void {
    this.update_config();
    // Called on every render: the heads (and the elements drawn for them)
    // are kept, their entities filled in place
    for (let i = this._heads.length; i <= this.config.heads_nb; i++) {
      this._heads.push({ entities: {} });
    }
    const device_id = this.device?.elements?.[0]?.id;
    if (!this._hass || !device_id) return;
    for (const entity_id in this._hass.entities) {
      const entity = this._hass.entities[entity_id];
      if (entity.device_id !== device_id) continue;
      const key = entity.translation_key;
      const domain = entity_id.split(".")[0];
      const channel = Number(this._hass.states[entity_id]?.attributes?.channel);
      if (channel >= 1 && channel <= this.config.heads_nb) {
        const head = this._heads[channel].entities;
        head[key] = entity;
        for (const alias of EVO_HEAD_ALIASES[key] ?? []) {
          head[alias] = entity;
        }
        continue;
      }
      this.entities[key] = entity;
      this.entities[domain + "." + key] = entity;
      for (const alias of EVO_DEVICE_ALIASES[key] ?? []) {
        this.entities[alias] = entity;
      }
    }
  }

  override _populate_entities_with_heads(): void {
    this._populate_entities();
  }

  /** The heads read the pump entities too. */
  override _render_head(head_id, masterOn) {
    const rendered = super._render_head(head_id, masterOn);
    const dose_head = this._heads[head_id]?.["dose_head"];
    if (dose_head) {
      dose_head.parent_entities = this.entities;
    }
    return rendered;
  }

  /**
   * The doses still to come today, from the tables of the heads whose
   * schedule is on, soonest first. `head` is the short name of the
   * supplement (its colour in the queue), or the head number.
   */
  dosing_queue_slots(): { head: string; volume: number; time: number }[] {
    if (!this._hass || !this.is_on()) return [];
    const now = local_time(new Date(), this._hass.config?.time_zone).minute;
    const slots: { head: string; volume: number; time: number }[] = [];
    for (let id = 1; id <= this.config.heads_nb; id++) {
      const entities = this._heads[id]?.entities ?? {};
      const state = (name: string) =>
        entities[name] ? this._hass.states[entities[name].entity_id] : null;
      if (state("schedule_enabled")?.state === "off") continue;
      const short_name =
        state("supplement")?.attributes?.supplement?.short_name || String(id);
      this.supplement_color[short_name] =
        this.config.heads["head_" + id]?.color;
      for (const dose of state("daily_dose")?.attributes?.schedule ?? []) {
        if (dose.time > now) {
          slots.push({
            head: short_name,
            volume: Number(dose.amount_ml),
            time: dose.time * 60,
          });
        }
      }
    }
    return slots.sort((a, b) => a.time - b.time);
  }

  /** The EVO publishes no message sensors: nothing to hide in the editor. */
  override _editor_common(): TemplateResult<1> {
    return html``;
  }
}

export class AMEvoDoser5 extends AMEvoDoser {
  static override styles = evo_styles(EVO5.box);

  constructor() {
    super();
    this.initial_config = config5;
  }
}

export class AMEvoDoser3 extends AMEvoDoser {
  static override styles = evo_styles(EVO3.box);

  constructor() {
    super();
    this.initial_config = config3;
  }
}

export class AMEvoDoser1 extends AMEvoDoser {
  static override styles = evo_styles(EVO1.box);

  constructor() {
    super();
    this.initial_config = config1;
  }
}
