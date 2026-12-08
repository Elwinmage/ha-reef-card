/**
 * @file One ReefSense probe of a ReefControl hub
 * @module devices.redsea.rscontrol.control_probe
 *
 * Mirrors the PowerSocket pattern used by RSPower: the parent RSControl
 * creates one ControlProbe per probe and hands it the probe's own entities,
 * so it renders its picture, values and situation bars autonomously.
 *
 * The integration tags every probe entity with `probe_uid` / `probe_type` /
 * `probe_index`; all probes of a type share the same translation keys, so the
 * parent groups them per probe and this element receives them under their
 * translation key. Two aliases are added on top (see `probe_aliases`):
 *   - `probe_primary`:   the probe's main reading (pH, ORP, salinity, the
 *                        temperature of a temperature probe, the ATO water
 *                        level, the leak flag);
 *   - `probe_secondary`: the embedded temperature of a pH, salinity or ATO
 *                        probe.
 * Measurement entities carry a `ranges` attribute,
 * `[acceptable_low, desired_low, desired_high, acceptable_high]`.
 *
 * Each reading is shown either on a situation bar or, in the compact mode
 * the card editor switches on (`compact_probes`), as a dot coloured by its
 * level with a sign telling on which side of the desired range it lies.
 * Clicking a bar or a dot opens the reading's last 24 hours.
 */

import { html, svg, nothing, TemplateResult } from "lit";
import { RSDevice } from "../../device";

import styles from "./control_probe.styles";
import style_common from "../../../utils/common.styles";
import style_animations from "../../../utils/animations.styles";
import {
  BAR_ZONES,
  bar_position,
  entity_ranges,
  HUB_LEVELS,
  level_color,
  level_from_ranges,
  level_sign,
  parse_ranges,
  sign_side,
} from "../../../utils/levels";
import type { ProbeLevel } from "../../../utils/levels";
import i18n from "../../../translations/myi18n";

// Re-exported: they were first written here, for the probes
export {
  bar_position,
  level_color,
  level_from_ranges,
  level_sign,
  parse_ranges,
};
export type { ProbeLevel };

// ─── Probe model ─────────────────────────────────────────────────────────────

/** Translation key of each probe type's main reading. */
// check-entities: uses probe_ph_value, probe_orp_value, probe_ec_value
// check-entities: uses probe_temperature, probe_water_level, probe_leak_detected
export const PRIMARY_KEYS: Record<string, string> = {
  ph: "probe_ph_value",
  orp: "probe_orp_value",
  ec: "probe_ec_value",
  temperature: "probe_temperature",
  ato: "probe_water_level",
  leak: "probe_leak_detected",
};

/** Probe types with an embedded temperature. */
export const SECONDARY_TYPES: readonly string[] = ["ph", "ec", "ato"];

/** Probe types whose main reading is not a number to print. */
export const HIDDEN_PRIMARY_TYPES: readonly string[] = ["ato", "leak"];

/**
 * Whether a probe is switched off: its `probe_enabled` switch is off (the
 * hub then neither reads nor watches it, as during a cleaning).
 * @param enabled: state object of its probe_enabled switch
 * @return true when the switch is off
 */
// check-entities: uses probe_enabled
export function probe_switched_off(enabled: any): boolean {
  return enabled?.state === "off";
}

/** Probe `status` values meaning it is unplugged from the hub. */
export const DISCONNECTED_STATUSES: readonly string[] = [
  "disconnected",
  "not_connected",
  "offline",
];

/**
 * Whether a probe is unplugged from the hub.
 * @param status: state object of its status entity
 * @param primary: state object of its main reading
 * @return true when its status or its main reading says so
 */
export function probe_disconnected(status: any, primary: any): boolean {
  const text = String(status?.state ?? "");
  if (DISCONNECTED_STATUSES.includes(text.toLowerCase())) return true;
  return primary?.state === "unavailable";
}

/**
 * Level of a reading: the hub's own verdict when it gives one, else
 * computed from the bounds. A disconnected probe has no valid reading.
 * @param value: state object of the reading
 * @param level: state object of the matching level entity
 * @param disconnected: whether the probe is unplugged
 * @return the level
 */
export function reading_level(
  value: any,
  level: any,
  disconnected: boolean,
): ProbeLevel {
  if (disconnected) return "error";
  const hub = HUB_LEVELS[level?.state];
  if (hub) return hub;
  if (!value) return "error";
  return level_from_ranges(parseFloat(value.state), entity_ranges(value));
}

/**
 * Add the `probe_primary` / `probe_secondary` aliases to a probe's entities.
 * @param type: the probe type
 * @param entities: the probe's entities, keyed by translation key
 * @return a new map with the aliases, when their entity exists
 */
export function probe_aliases(
  type: string,
  entities: Record<string, any>,
): Record<string, any> {
  const result = { ...entities };
  const primary = entities[PRIMARY_KEYS[type]];
  if (primary) result.probe_primary = primary;
  if (SECONDARY_TYPES.includes(type) && entities.probe_temperature) {
    result.probe_secondary = entities.probe_temperature;
  }
  return result;
}

/** Dialog showing the history of each reading. */
const HISTORY_DIALOGS: Record<string, string> = {
  probe_primary: "probe_history",
  probe_secondary: "probe_temp_history",
};

/** Origins a leak probe reports, to the side the water came from. */
const LEAK_SOURCES: Record<string, string> = {
  aquarium_water_leak: "aquarium",
  rodi_water_leak: "rodi",
};

/** Icon of each side a leak may come from. */
const LEAK_ICONS: Record<string, string> = {
  aquarium: "mdi:fish",
  rodi: "mdi:cup-water",
};

/** Level entity judging each reading. */
const LEVEL_KEYS: Record<string, string> = {
  probe_primary: "probe_level",
  probe_secondary: "probe_temp_level",
};

/** A reading and the bounds it is placed against. */
interface BarSeries {
  key: string;
  value: number;
  ranges: number[] | null;
}

// ─── Probe title ─────────────────────────────────────────────────────────────

/** Translation key of each probe type's name, for the titles. */
const TYPE_LABEL_KEYS: Record<string, string> = {
  ph: "probe_type_ph",
  orp: "probe_type_orp",
  ec: "probe_type_ec",
  temperature: "probe_type_temperature",
  ato: "probe_type_ato",
  leak: "probe_type_leak",
};

/** Names the hub gives a probe of each type when nothing else names it. */
const HUB_DEFAULT_NAMES: Record<string, string> = {
  ph: "ph",
  orp: "orp",
  ec: "ec",
  temperature: "temperature",
  ato: "ato",
  leak: "leak",
};

/**
 * Title of a probe, in the language of the card.
 *
 * A probe is named when it is installed, in the language of whatever
 * installed it: the ReefBeat app writes its type then its uid digits
 * ("Salinité 7BF", "Fuite 32B"), the integration "Leak 32B", the hub alone
 * just the type. Such a name is not the user's: shown as is, a French app
 * puts French in an English dashboard. It is rewritten with the type in the
 * card's language and the same digits. A name the user chose is kept.
 * @param name: the name the hub reports, empty when there is none
 * @param type: the probe type (ph, orp, ec, temperature, ato, leak)
 * @param uid: the probe uid, e.g. 0x007BF
 * @return the title to show
 */
export function probe_title(name: string, type: string, uid: string): string {
  const key = TYPE_LABEL_KEYS[type];
  const label = key ? i18n._(key) : type;
  const digits = String(uid || "")
    .replace(/^0x/i, "")
    .replace(/^0+/, "")
    .toUpperCase();
  const trimmed = String(name || "").trim();
  if (!trimmed) {
    return digits ? `${label} ${digits}` : label;
  }
  // "<type in any language> <uid digits>": the default name of an install
  if (digits && trimmed.toUpperCase().endsWith(` ${digits}`)) {
    const head = trimmed.slice(0, -(digits.length + 1)).trim();
    // A single word or two before the digits: a type name, not a sentence
    if (head && head.split(/\s+/).length <= 2) {
      return `${label} ${digits}`;
    }
  }
  if (trimmed.toLowerCase() === HUB_DEFAULT_NAMES[type]) {
    return digits ? `${label} ${digits}` : label;
  }
  return trimmed;
}

// ─── Element ─────────────────────────────────────────────────────────────────

export class ControlProbe extends RSDevice {
  static styles = [styles, style_common, style_animations];

  static get properties() {
    return {
      state_on: {},
    };
  }

  state_on: boolean = false;
  probe_type: string = "";
  probe_uid: string = "";
  slot_id: number = 0;
  // Every entity of a key several entities share (EC range bounds per unit)
  alternates: Record<string, any[]> = {};

  // Last states the picture depends on, to re-render only on a change
  private _signature: string = "";

  constructor() {
    super();
    this.state_on = false;
  }

  override render() {
    return this._render();
  }

  set hass(obj: any) {
    this._setting_hass(obj);
    this.pick_alternates();
    const signature = this._states_signature();
    if (signature !== this._signature) {
      this._signature = signature;
      this.requestUpdate();
    }
  }

  get hass(): any {
    return this._hass;
  }

  update_state(value: boolean): void {
    this.state_on = value;
    this.requestUpdate();
  }

  /**
   * Re-read this probe's entities from Home Assistant, for an open dialog.
   *
   * Called by the dialog on every hass update, before it resolves its rows:
   * the hub only re-sorts entities when it renders, later than that.
   * @param hass: the Home Assistant object the dialog just received
   */
  refresh_entities(hass: any): void {
    if (hass) this._hass = hass;
    const fresh = (this.device as any)?.probe_entities_now?.(
      this.probe_type,
      this.probe_uid,
    );
    if (fresh) {
      this.entities = fresh.entities;
      this.alternates = fresh.alternates;
    }
    this.pick_alternates();
  }

  /**
   * Bind each shared key to the entity that is usable now.
   *
   * An EC probe has one set of range bounds per display unit, sharing their
   * translation keys, and only the set of the selected unit is available.
   * The hub picks one when it scans; this follows a unit changed since,
   * so a dialog open on the probe shows the bounds of the new unit.
   */
  pick_alternates(): void {
    if (!this._hass || !this.entities) return;
    for (const [key, candidates] of Object.entries(this.alternates ?? {})) {
      if (!Array.isArray(candidates) || candidates.length < 2) continue;
      const usable = candidates.find((entity: any) => {
        const state = this._hass?.states?.[entity?.entity_id]?.state;
        return state !== undefined && state !== "unavailable";
      });
      if (!usable || this.entities[key] === usable) continue;
      const domain = String(usable.entity_id).split(".")[0];
      this.entities[key] = usable;
      this.entities[domain + "." + key] = usable;
    }
  }

  /**
   * Title of this probe in the card's language, for the dialogs.
   * @return the translated default name, or the name the user chose
   */
  display_name(): string {
    const name = this.get_entity("probe_name")?.state;
    return probe_title(
      name && !["unknown", "unavailable"].includes(name) ? name : "",
      this.probe_type,
      this.probe_uid,
    );
  }

  /**
   * Everything the picture itself draws from (the values print themselves).
   * @return a string that changes whenever the bars or blink must change
   */
  private _states_signature(): string {
    return [
      "probe_primary",
      "probe_secondary",
      "probe_level",
      "probe_temp_level",
      "probe_status",
      "leak_detector_enabled",
      "leak_detector",
      "probe_enabled",
    ]
      .map((key) => {
        const st = this.get_entity(key);
        return st
          ? st.state + JSON.stringify(st.attributes?.ranges ?? null)
          : "";
      })
      .join("|");
  }

  // ── Predicates for the mapping ─────────────────────────────────────────

  /**
   * Whether the main reading is printed: not for ATO and leak probes, whose
   * main reading is a state rather than a number.
   * @return true when it is shown
   */
  show_primary(): boolean {
    return (
      !HIDDEN_PRIMARY_TYPES.includes(this.probe_type) &&
      !!this.entities?.probe_primary
    );
  }

  /**
   * Whether the probe has an embedded temperature.
   * @return true for a pH, salinity or ATO probe exposing it
   */
  has_secondary(): boolean {
    return !!this.entities?.probe_secondary;
  }

  /**
   * Whether the probe is unplugged from the hub.
   * @return true when its status or its main reading says so
   */
  is_disconnected(): boolean {
    return probe_disconnected(
      this.get_entity("probe_status"),
      this.get_entity("probe_primary"),
    );
  }

  primary_level(): ProbeLevel {
    return this._level("probe_primary", "probe_level");
  }

  secondary_level(): ProbeLevel {
    return this._level("probe_secondary", "probe_temp_level");
  }

  primary_color(): string {
    return level_color(this.primary_level());
  }

  secondary_color(): string {
    return level_color(this.secondary_level());
  }

  /**
   * Level of a reading: the hub's own verdict when it gives one, else
   * computed from the bounds. A disconnected probe has no valid reading.
   * @param value_key: the reading's entity key
   * @param level_key: the matching level entity key
   * @return the level
   */
  private _level(value_key: string, level_key: string): ProbeLevel {
    return reading_level(
      this.get_entity(value_key),
      this.get_entity(level_key),
      this.is_disconnected(),
    );
  }

  /**
   * Reading and bounds of a measurement entity.
   * @param key: the entity key
   * @return the series, or null without such entity
   */
  private _series(key: string): BarSeries | null {
    const st = this.get_entity(key);
    if (!st) return null;
    return {
      key: key,
      value: parseFloat(st.state),
      ranges: entity_ranges(st),
    };
  }

  /**
   * The readings drawn beside the probe, main one first: the main reading
   * when it is a number, then the embedded temperature.
   * @return the series, those without an entity left out
   */
  drawn_series(): BarSeries[] {
    const out: BarSeries[] = [];
    const primary = this.show_primary() ? this._series("probe_primary") : null;
    if (primary) out.push(primary);
    const secondary = this.has_secondary()
      ? this._series("probe_secondary")
      : null;
    if (secondary) out.push(secondary);
    return out;
  }

  /**
   * Whether the probe is switched off (its `probe_enabled` switch): it is
   * then drawn greyed, readings included, and never blinks.
   * @return true when the hub does not read it
   */
  is_switched_off(): boolean {
    return probe_switched_off(this.get_entity("probe_enabled"));
  }

  /**
   * Whether a leak probe is switched off: the hub's leak detection is
   * disabled (its setting, or the state the hub reports without it). The
   * probe is then drawn dimmed, as the RSATO+ does with its leak sensor.
   * @return true for a leak probe the hub does not watch
   */
  leak_muted(): boolean {
    if (this.probe_type !== "leak") return false;
    const setting = this.get_entity("leak_detector_enabled");
    const state = setting ?? this.get_entity("leak_detector");
    return state?.state === "off";
  }

  /**
   * Whether a leak probe is wet.
   * @return true when it detects water
   */
  leak_detected(): boolean {
    return this.get_entity("probe_primary")?.state === "on";
  }

  /**
   * Icon telling where the water of a detected leak comes from: a fish for
   * the tank, a cup of water for the ATO reservoir. The probe tells it
   * itself (`probe_leak_status`, read by the integration as soon as the
   * probe turns wet).
   * @return the icon, or "" when there is no leak or its side is unknown
   */
  leak_icon(): string {
    if (!this.leak_detected()) return "";
    const source = LEAK_SOURCES[this.get_entity("probe_leak_status")?.state];
    return LEAK_ICONS[source] ?? "";
  }

  /**
   * Whether the readings are shown as dots rather than bars.
   * @return true in the compact mode
   */
  is_compact(): boolean {
    return this.config?.compact === true;
  }

  /**
   * Open the history of a reading.
   *
   * The dialog resolves its entities through the element it is given: the
   * probe itself stands for it, since the dialog wants an element whose
   * device holds the probe's entities (as the cog is).
   * @param key: "probe_primary" or "probe_secondary"
   */
  open_history(key: string): void {
    this.dispatchEvent(
      new CustomEvent("display-dialog", {
        bubbles: true,
        composed: true,
        detail: {
          type: HISTORY_DIALOGS[key],
          elt: {
            device: this,
            get_entity: (k: string) => this.get_entity(k),
          },
        },
      }),
    );
  }

  // ── Rendering ───────────────────────────────────────────────────────────

  /**
   * Picture settings in effect: the type's own, or its `no_temp` variant
   * when the probe has no embedded temperature (a pH probe without
   * temperature has a picture, and so a geometry, of its own).
   * @return the configuration holding image, img_css, aspect and bar
   */
  view(): any {
    const conf: any = this.config ?? {};
    if (conf.no_temp && !this.has_secondary()) {
      return { ...conf, ...conf.no_temp };
    }
    return conf;
  }

  /**
   * Picture of the probe.
   * @return the image URL
   */
  probe_image(): string {
    return String(this.view().image ?? "");
  }

  _render(_style = null, _substyle = null): TemplateResult {
    this.to_render = false;
    if (!this.config || !this._hass || !this.entities) {
      return html``;
    }
    const view = this.view();
    const box_style = this.get_style({ css: view.img_css });
    if (!this.state_on) {
      // Hub switched off: the probe is still there, but it measures nothing,
      // so only its picture is drawn (no value, bar, cog or alert)
      return html`
        <div class="probe">
          <div class="probe_box" style="${box_style}">
            <img class="probe_img off" src="${this.probe_image()}" alt="" />
          </div>
        </div>
      `;
    }
    // Switched off first: an unread probe may well look disconnected
    const alert = this.is_switched_off()
      ? "switched_off"
      : this.is_disconnected()
        ? "blink-alert"
        : this.leak_muted()
          ? "muted"
          : "";
    // Everything is drawn inside the picture box, in % of the picture
    return html`
      <div class="probe ${alert}">
        <div class="probe_box" style="${box_style}">
          <img class="probe_img" src="${this.probe_image()}" alt="" />
          ${this.is_compact() ? this._render_dots() : this._render_bars()}
          ${this._render_elements(this.state_on)}
        </div>
      </div>
    `;
  }

  /**
   * Situation bars, beside the probe tube.
   *
   * The main reading goes on the left bar and the temperature on the right
   * one. A probe type without a left bar (a temperature probe, whose main
   * reading is a temperature) draws its main reading on the right. The
   * water level of an ATO probe is not drawn here: only its temperature is.
   */
  _render_bars(): TemplateResult | typeof nothing {
    const bar = this.view().bar;
    if (!bar) return nothing;
    const series = this.drawn_series();
    const primary = series.find((s) => s.key === "probe_primary") ?? null;
    const secondary = series.find((s) => s.key === "probe_secondary") ?? null;
    let left: BarSeries | null = null;
    let right: BarSeries | null = secondary;
    if (primary && bar.left) left = primary;
    else if (primary && !right) right = primary;
    if (!left && !right) return nothing;
    return html`<svg
      class="bars"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      ${left ? this._render_bar(bar, bar.left, left) : nothing}
      ${right && bar.right ? this._render_bar(bar, bar.right, right) : nothing}
    </svg>`;
  }

  /**
   * One bar: five coloured zones and a cursor at the reading.
   * @param bar: the bar geometry (top and bottom, in % of the picture)
   * @param x: the bar's [left, right] edges, in % of the picture width
   * @param series: the reading placed on it
   */
  _render_bar(bar: any, x: number[], series: BarSeries): TemplateResult {
    const [x0, x1] = x;
    const width = x1 - x0;
    const zone = (bar.bottom - bar.top) / BAR_ZONES.length;
    const zones = BAR_ZONES.map(
      (color, idx) =>
        svg`<rect x="${x0}" y="${bar.top + idx * zone}" width="${width}"
          height="${zone}" fill="${color}"></rect>`,
    );

    const pos = this.is_disconnected()
      ? null
      : bar_position(series.value, series.ranges);
    let cursor: TemplateResult | typeof nothing = nothing;
    if (pos !== null) {
      // A square on screen: the picture is `aspect` times taller than wide
      const size = width * 0.6;
      const height = size / (this.view().aspect || 1);
      const cy = bar.top + pos * (bar.bottom - bar.top);
      cursor = svg`<rect class="cursor" x="${x0 + (width - size) / 2}"
        y="${cy - height / 2}" width="${size}" height="${height}"
        fill="black" stroke="white" stroke-width="1"
        vector-effect="non-scaling-stroke"></rect>`;
    }
    return svg`<g class="bar" @click=${(e: Event) => {
      e.stopPropagation();
      this.open_history(series.key);
    }}>${zones}${cursor}</g>`;
  }

  /**
   * Compact mode: one dot per reading, under the probe's cog, coloured by
   * its level, with "+" or "-" beside it when the reading is above or
   * below its desired range.
   */
  _render_dots(): TemplateResult | typeof nothing {
    const dots = this.view().dots;
    if (!dots) return nothing;
    const disconnected = this.is_disconnected();
    return html`${this.drawn_series().map((series, idx) => {
      const level = reading_level(
        this.get_entity(series.key),
        this.get_entity(LEVEL_KEYS[series.key]!),
        disconnected,
      );
      const sign =
        level === "desired" || level === "error"
          ? ""
          : level_sign(series.value, series.ranges);
      const color = level_color(level);
      const top = Number(dots.top) + idx * Number(dots.gap ?? 0);
      return html`<div
        class="dot"
        style="top:${top}%;left:${dots.left ?? 50}%;background:${color}"
        @click="${(e: Event) => {
          e.stopPropagation();
          this.open_history(series.key);
        }}"
      >
        <span class="sign ${sign_side(sign)}" style="color:${color}"
          >${sign}</span
        >
      </div>`;
    })}`;
  }
}
