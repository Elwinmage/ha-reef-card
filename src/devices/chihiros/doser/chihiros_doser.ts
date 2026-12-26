/**
 * Chihiros dosing pump (2 or 4 heads), drawn like a Reefdoser EVO.
 *
 * The pump belongs to the chihiros integration (TheMicDiet/chihiros-led-
 * control), which this card does not ask to change: the head an entity
 * belongs to is only in its unique id, which the frontend cannot read. The
 * reeftank integration publishes the map of the pump's entities, head by
 * head, on its `doser_heads` sensor (attached to the pump's device), and
 * adds the entities the pump has not: the supplement of a head, its assisted
 * dosing and its maintenance tasks, which carry a `channel` attribute like
 * those of the Reefdoser EVO.
 *
 * Entities are filed on their head under their translation key and under the
 * names of the ReefDose head (the aliases below), so the ReefDose / EVO
 * drawing and dialogs work. The translation keys of the chihiros integration
 * used here are checked against its repository by
 * scripts/check_third_party.py (`check-third-party: uses` comments).
 */
import { css, html, TemplateResult } from "lit";

import { AMEvoDoser, evo_styles } from "../../aquamedic/evodoser/evodoser";
import { dialogs_device } from "../../device.dialogs";
import { dialogs_chihiros } from "./chihiros.dialogs";
import { local_time } from "../../redsea/rsled/rsled_program";
import { CHIHIROS2, CHIHIROS4, config2, config4 } from "./chihiros.mapping";
import i18n from "../../../translations/myi18n";
import { has_component } from "../../../aquarium/api";
import {
  REEFTANK_HACS_URL,
  REEFTANK_INTEGRATION_URL,
  REEFTANK_SETUP_URL,
} from "../../../utils/constants";

/** Translation key of the reeftank sensor holding the map of the pump. */
export const DOSER_HEADS = "doser_heads";

/**
 * Names of the head entities, from the translation keys of the chihiros
 * integration (and of reeftank) to the ReefDose ones the head elements and
 * dialogs use.
 */
export const CHIHIROS_HEAD_ALIASES: Record<string, string[]> = {
  pump_schedule: ["schedule_enabled"],
  // Before 2.0.0 of the integration only: a draft until its schedule is saved
  pump_daily_dose: ["daily_dose"],
  pump_dosed_today: ["auto_dosed_today"],
  pump_dose: ["manual_dose"],
  pump_container_size: ["save_initial_container_volume"],
  pump_container_remaining: ["container_volume"],
  pump_container_lasts: ["remaining_days"],
  doser_supplement: ["supplement", "supplements"],
  // Filed after the entities of the pump: takes the place of its draft
  doser_daily_dose: ["daily_dose"],
};

// The keys of the map are those of TheMicDiet's integration (reeftank
// renames SH1FT-W's): checked against its repository.
// check-third-party: uses pump_schedule, pump_dosed_today
// check-third-party: uses pump_dose, pump_dose_volume, pump_container_size
// check-third-party: uses pump_container_remaining, pump_container_lasts
// check-third-party: uses pump_container_refilled
// check-third-party: uses calibrate_pump, pump_last_calibration, pump_total

export class ChihirosDoser extends AMEvoDoser {
  static override styles = evo_styles(CHIHIROS4.box);

  override head_tag = "chihiros-dose-head";

  constructor() {
    super();
    this.load_dialogs([dialogs_device, dialogs_chihiros]);
  }

  /** The map of the pump published by reeftank, null without it. */
  doser_map(): Record<string, any> | null {
    const device_id = this.device?.elements?.[0]?.id;
    if (!this._hass || !device_id) return null;
    for (const entity_id in this._hass.entities) {
      const entity = this._hass.entities[entity_id];
      if (
        entity.device_id === device_id &&
        entity.translation_key === DOSER_HEADS
      ) {
        const state = this._hass.states[entity_id];
        return state ? { entity, state } : null;
      }
    }
    return null;
  }

  /** File an entity on a head, under its key and its ReefDose names. */
  _file_on_head(head: number, key: string, entity: any): void {
    const entities = this._heads[head]?.entities;
    if (!entities || !entity) return;
    entities[key] = entity;
    for (const alias of CHIHIROS_HEAD_ALIASES[key] ?? []) {
      entities[alias] = entity;
    }
  }

  /**
   * File the entities of the pump: those of a head (from reeftank's map,
   * and reeftank's own by their `channel`) on their head, the others on the
   * pump. A head also sees the pump ones (calibration...).
   */
  override _populate_entities(): void {
    this.update_config();
    for (let i = this._heads.length; i <= this.config.heads_nb; i++) {
      this._heads.push({ entities: {} });
    }
    const map = this.doser_map();
    if (!map) return;
    this.entities[DOSER_HEADS] = map.entity;
    const attributes = map.state.attributes ?? {};
    for (const [head, keys] of Object.entries<Record<string, string>>(
      attributes.heads ?? {},
    )) {
      for (const [key, entity_id] of Object.entries(keys)) {
        this._file_on_head(Number(head), key, this._hass.entities[entity_id]);
      }
    }
    for (const [key, entity_id] of Object.entries<string>(
      attributes.common ?? {},
    )) {
      const entity = this._hass.entities[entity_id];
      if (entity) this.entities[key] = entity;
    }
    const device_id = map.entity.device_id;
    for (const entity_id in this._hass.entities) {
      const entity = this._hass.entities[entity_id];
      if (entity.device_id !== device_id || entity.platform !== "reeftank") {
        continue;
      }
      const channel = Number(this._hass.states[entity_id]?.attributes?.channel);
      if (channel >= 1 && channel <= this.config.heads_nb) {
        this._file_on_head(channel, entity.translation_key, entity);
      }
    }
  }

  /** On while reeftank's map of the pump is: the pump has no power switch. */
  override is_on(): boolean {
    const state = this.doser_map()?.state?.state;
    return state !== undefined && !Number.isNaN(Number(state));
  }

  /**
   * The doses a head gives in a day, from its program as reeftank gives it
   * (`doser_schedule`): single, 24 hours and timer programs, on the days it
   * doses; the pump splits a custom program itself, it is not listed. For a
   * program set in the vendor's app, the one reeftank observed.
   */
  head_slots(
    entities: Record<string, any>,
    weekday: number,
  ): { volume: number; time: number }[] {
    const attributes =
      this._hass?.states[entities["doser_schedule"]?.entity_id]?.attributes;
    const program = attributes?.external
      ? attributes.observed
      : attributes?.schedule;
    if (!program?.type) return [];
    if (Array.isArray(program.days) && !program.days.includes(weekday)) {
      return [];
    }
    const daily = Number(program.dd) || 0;
    if (program.type === "single") {
      return [{ volume: daily, time: Number(program.time) || 0 }];
    }
    if (program.type === "hourly") {
      const minute = Number(program.min) || 0;
      return Array.from({ length: 24 }, (_x, hour) => ({
        volume: Math.round((daily / 24) * 10) / 10,
        time: hour * 60 + minute,
      }));
    }
    if (program.type === "timer") {
      return (program.intervals ?? []).map((interval: any) => ({
        volume: Number(interval.volume) || 0,
        time: Number(interval.st) || 0,
      }));
    }
    if (program.type === "custom") {
      // The pump spreads the daily dose evenly over every dose of its
      // windows: nd doses from st to end, the first at st, the last at end
      const times: number[] = [];
      for (const interval of program.intervals ?? []) {
        const start = Number(interval.st) || 0;
        const end = Number(interval.end) || 0;
        const count = Number(interval.nd) || 0;
        if (count <= 0 || end < start) continue;
        const step = count > 1 ? Math.floor((end - start) / (count - 1)) : 0;
        for (let i = 0; i < count; i++) times.push(start + i * step);
      }
      const volume =
        times.length > 0 ? Math.round((daily / times.length) * 10) / 10 : 0;
      return times.sort((a, b) => a - b).map((time) => ({ volume, time }));
    }
    return [];
  }

  /**
   * The doses still to come today, from the programs of the heads whose
   * schedule runs, soonest first. `head` is the short name of the
   * supplement (its colour in the queue).
   */
  override dosing_queue_slots(): {
    head: string;
    volume: number;
    time: number;
  }[] {
    if (!this._hass || !this.is_on()) return [];
    const now = local_time(new Date(), this._hass.config?.time_zone);
    const slots: { head: string; volume: number; time: number }[] = [];
    for (let id = 1; id <= this.config.heads_nb; id++) {
      const entities = this._heads[id]?.entities ?? {};
      const state = (name: string) =>
        entities[name] ? this._hass.states[entities[name].entity_id] : null;
      if (
        state("schedule_enabled")?.state !== "on" &&
        !state("doser_schedule")?.attributes?.external
      ) {
        continue;
      }
      const supplement = state("supplement")?.attributes?.supplement;
      // A head without supplement is drawn empty (add a supplement): its
      // doses leave the queue with its bottle, as on a ReefDose
      if (supplement?.uid === "null") continue;
      const short_name = supplement?.short_name || String(id);
      this.supplement_color[short_name] =
        this.config.heads["head_" + id]?.color;
      for (const dose of this.head_slots(entities, now.weekday)) {
        if (dose.time > now.minute && dose.volume > 0) {
          slots.push({
            head: short_name,
            volume: dose.volume,
            time: dose.time * 60,
          });
        }
      }
    }
    return slots.sort((a, b) => a.time - b.time);
  }
}

export class ChihirosDoser4 extends ChihirosDoser {
  static override styles = evo_styles(CHIHIROS4.box);

  constructor() {
    super();
    this.initial_config = config4;
  }
}

export class ChihirosDoser2 extends ChihirosDoser {
  static override styles = evo_styles(CHIHIROS2.box);

  constructor() {
    super();
    this.initial_config = config2;
  }
}

/**
 * A Chihiros dosing pump without the map of reeftank: its heads cannot be
 * told apart. Says what to do instead of drawing the pump, with the links
 * doing it: install and set up reeftank when it is not loaded, open it when
 * it is loaded but has not mapped this pump (an older version, or the pump
 * appeared before a reload).
 */
export class ChihirosNeedsReeftank extends ChihirosDoser {
  static override styles = [
    ...evo_styles(CHIHIROS4.box),
    css`
      .needs_reeftank {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 8px 6px;
        pointer-events: auto;
      }
      .needs_reeftank p {
        margin: 0;
      }
      .reeftank_links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
      }
      .reeftank_link {
        padding: 4px 12px;
        border-radius: 16px;
        text-decoration: none;
        white-space: nowrap;
        color: white;
        border: 1px solid white;
      }
      .reeftank_link.primary {
        color: var(--primary-color, #03a9f4);
        background: white;
      }
    `,
  ];

  constructor() {
    super();
    this.initial_config = config4;
  }

  /** The message and links for the state of reeftank in this HA. */
  private _reeftank_help(): TemplateResult {
    const link = (url: string, key: string, primary = false) =>
      html`<a
        class="reeftank_link${primary ? " primary" : ""}"
        href="${url}"
        target="_blank"
        rel="noopener noreferrer"
        >${i18n._(key)}</a
      >`;
    if (has_component(this._hass, "reeftank")) {
      return html`<p>${i18n._("chihiros_reeftank_no_map")}</p>
        <div class="reeftank_links">
          ${link(REEFTANK_INTEGRATION_URL, "chihiros_reeftank_open", true)}
        </div>`;
    }
    return html`<p>${i18n._("chihiros_needs_reeftank")}</p>
      <div class="reeftank_links">
        ${link(REEFTANK_HACS_URL, "chihiros_reeftank_install", true)}
        ${link(REEFTANK_SETUP_URL, "chihiros_reeftank_setup")}
      </div>`;
  }

  override render(): TemplateResult {
    this.update_config();
    return html`<div class="device_bg">
      <img
        class="device_img_disabled"
        alt=""
        src="${this.config.background_img}"
        style="${this.get_style(this.config)}"
      />
      <div class="disabled_in_ha needs_reeftank">${this._reeftank_help()}</div>
    </div>`;
  }
}
