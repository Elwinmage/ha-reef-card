/**
 * Seneye monitor view (krisrice1990-alt/seneye, domain `seneye`).
 *
 * The monitor is drawn without the icons printed on its face; the view puts
 * them back, coloured by the state of each reading:
 * - the temperature, NH3 and pH dials: green inside the reference band of
 *   the parameter, orange outside it but within the acceptable range, red
 *   beyond, grey without a value (no slide, out of the water...). Each one
 *   has the trend Seneye sends beside it (rising, falling, steady);
 * - the slide dial: the slide life left;
 * - power and cloud: connected, stale readings, disconnected.
 *
 * Two looks (device option `display_style`): `rings` (the icon in a ring of
 * its colour, the value on its left) and `gauges` (each dial a gauge of the
 * reference range, the value in the middle, the icon on its left). The icons
 * (`show_icons`) and the units (`show_units`) can be hidden, on the monitor
 * and beside it; a ring without its icon has the value inside. The bands are those of the parameters catalog
 * (reeftank / redsea), the same as the parameters card, for the water the
 * monitor is in: the `water` device option, else the one of the reeftank
 * aquarium it is placed in, else marine for a Reef. A Home or Pond monitor
 * whose water is unknown reads Seneye's own status for its temperature and
 * pH. `ranges` in the device options overrides the bands.
 *
 * The `readings` device option orders the readings and hides those it leaves
 * out: the first four the monitor has are on its face, the others (by default
 * NH4, O2 and the light readings of a Reef) beside it, as a list or as gauges
 * (`side_style`), with the red, green and blue shares of the
 * light (`show_spectrum`) when the integration reads them from seneye.me:
 * three bars, or a curve through them (`spectrum_style`).
 */

import { html, svg, TemplateResult } from "lit";

import type { HassConfig } from "../../types/index";

import i18n from "../../translations/myi18n";
import { RSDevice } from "../device";
import { sortable_rows, style_sortable } from "../../base/sortable_rows";
import {
  CHEMISTRIES,
  DEFAULT_RANGES,
  load_catalog,
} from "../../base/reef_parameters";
import {
  WATERS,
  aquarium_water,
  parse_water,
  type Water,
} from "../../utils/parameter_zones";

import style_common from "../../utils/common.styles";
import style_animations from "../../utils/animations.styles";
import style_seneye from "./seneye.styles";
import {
  config,
  FACE,
  SENEYE_STYLES,
  SIDE_STYLES,
  type SeneyeStyle,
} from "./seneye.mapping";
import {
  FACE_SLOTS,
  LIGHT_READINGS,
  PRINTED,
  RANGED_READINGS,
  READINGS,
  SENEYE_PARAMETERS,
  SLIDE_LIFE_DAYS,
  SPECTRUM_CHANNELS,
  SPECTRUM_NM,
  SPECTRUM_STYLES,
  gauge_position,
  lapsed_spectrum,
  level_of,
  number_state,
  read_spectra,
  resolve_seneye_entities,
  short_value,
  shown_readings,
  slide_level,
  smooth_path,
  spectrum_entities,
  trend_of,
  zones_of,
  type Level,
  type Reading,
  type SeneyeEntities,
  type SeneyeKey,
  type SeneyeSpectrum,
  type SpectrumStyle,
} from "../../utils/seneye";

/** Icon of a reading on a dial, or its symbol. */
const FACE_ICONS: Partial<Record<Reading, string>> = {
  temperature: "mdi:thermometer",
  slide: "mdi:sim-outline",
  par: "mdi:white-balance-sunny",
  lux: "mdi:brightness-5",
  kelvin: "mdi:palette",
  light: "mdi:lightbulb-on-outline",
};
const SYMBOLS: Partial<Record<Reading, TemplateResult>> = {
  nh3: html`NH<sub>3</sub>`,
  ph: html`pH`,
  nh4: html`NH<sub>4</sub>`,
  o2: html`O<sub>2</sub>`,
};
/** Icon of a reading in the list. */
const LIST_ICONS: Partial<Record<Reading, string>> = {
  ...FACE_ICONS,
  nh3: "mdi:molecule",
  ph: "mdi:ph",
  nh4: "mdi:molecule",
  o2: "mdi:chart-bubble",
};
const TREND_ICONS = {
  "1": "mdi:arrow-top-right",
  "-1": "mdi:arrow-bottom-right",
  "0": "mdi:approximately-equal",
};

/** Gauge sweep: from 220° to 40° (clockwise, 0° = 3 o'clock). */
const GAUGE_FROM = -220;
const GAUGE_SWEEP = 260;
/** Share of the gauge given to each red end, beyond min and max. */
const GAUGE_END = 0.1;

export class Seneye extends RSDevice {
  static override styles = [
    style_common,
    style_animations,
    style_sortable,
    style_seneye,
  ];

  private _entities: SeneyeEntities | null = null;
  private _spectrum_ids: string[] = [];
  private _entities_registry: unknown = null;
  private _entities_devices = "";
  private _watched: unknown[] = [];
  private _catalog_asked = false;

  constructor() {
    super();
    this.initial_config = config as any;
  }

  /** The HA model ("Seneye Reef", "Seneye Home", "Seneye Pond") keys the options. */
  override config_model(): string {
    return this.device?.elements?.[0]?.model ?? "Seneye Reef";
  }

  /** Entities are found by name, in _get_entities(). */
  override _populate_entities(): void {}

  private _device_ids(): string[] {
    return (this.device?.elements ?? [])
      .map((el) => el?.id)
      .filter((id): id is string => !!id);
  }

  /** Entities of the monitor, found again when the registry changes. */
  private _get_entities(): SeneyeEntities {
    const registry = this._hass?.entities;
    const devices = this._device_ids().join(",");
    if (
      !this._entities ||
      this._entities_registry !== registry ||
      this._entities_devices !== devices
    ) {
      this._entities = resolve_seneye_entities(this._hass, this._device_ids());
      this._spectrum_ids = spectrum_entities(this._hass, this._device_ids());
      this._entities_registry = registry;
      this._entities_devices = devices;
    }
    return this._entities;
  }

  /** Water the monitor is in, null when nothing tells it. */
  water(): Water | null {
    return (
      parse_water(this.get_config_value("water")) ??
      aquarium_water(this._hass, { devices: this._device_ids() }) ??
      (/reef/i.test(this.config_model()) ? "marine" : null)
    );
  }

  /** Connected: not reported disconnected. */
  override is_on(): boolean {
    return !this._flag("disconnected");
  }

  private _flag(key: SeneyeKey): boolean {
    const entity_id = this._get_entities()[key];
    return !!entity_id && this._hass?.states?.[entity_id]?.state === "on";
  }

  private _state(key: SeneyeKey): any {
    const entity_id = this._get_entities()[key];
    return entity_id ? this._hass?.states?.[entity_id] : undefined;
  }

  /** Redraw when a watched state changes; ask the catalog bands once. */
  override _setting_hass(obj: HassConfig): void {
    super._setting_hass(obj);
    if (this.isEditorMode) return;
    if (!this._catalog_asked) {
      this._catalog_asked = true;
      void load_catalog(obj).then((changed) => {
        if (changed) this.requestUpdate();
      });
    }
    const watched = [
      ...Object.values(this._get_entities()),
      ...this._spectrum_ids,
    ].map((entity_id) => obj.states?.[entity_id as string]);
    const same =
      watched.length === this._watched.length &&
      watched.every((state, pos) => state === this._watched[pos]);
    if (!same || this.to_render) {
      this._watched = watched;
      this.requestUpdate();
    }
  }

  /** Look of the dials, from the device options. */
  style_of(): SeneyeStyle {
    const value = this.get_config_value("display_style");
    return (SENEYE_STYLES as readonly string[]).includes(value)
      ? (value as SeneyeStyle)
      : "rings";
  }

  /** Look of the light spectrum, from the device options. */
  private _spectrum_style(): SpectrumStyle {
    return this.get_config_value("spectrum_style") === "curve"
      ? "curve"
      : "bars";
  }

  /** Whether an option is on (it is by default). */
  private _shows(
    option: "show_icons" | "show_units" | "show_spectrum",
  ): boolean {
    return (this.config as any)?.[option] !== false;
  }

  private _zones(key: SeneyeKey): number[] | null {
    return zones_of(
      key,
      DEFAULT_RANGES,
      this.water(),
      (this.config as any)?.ranges,
      CHEMISTRIES[SENEYE_PARAMETERS[key] ?? ""]?.unit,
      this._state(key)?.attributes?.unit_of_measurement,
    );
  }

  /** Level, value and trend of a reading. */
  reading(key: SeneyeKey): {
    value: number | null;
    level: Level;
    trend: -1 | 0 | 1 | null;
    zones: number[] | null;
    judged: boolean;
  } {
    const state = this._state(key);
    const value = number_state(this._hass, this._get_entities()[key]);
    const zones = this._zones(key);
    const status = state?.attributes?.status;
    const judged =
      zones !== null ||
      (status !== undefined && status !== null) ||
      (PRINTED as string[]).includes(key);
    return {
      value,
      zones,
      judged,
      level: judged || value === null ? level_of(value, zones, status) : "none",
      trend: value === null ? null : trend_of(state?.attributes?.trend),
    };
  }

  private _more_info(key: SeneyeKey): void {
    this._open(this._get_entities()[key]);
  }

  private _open(entity_id: string | undefined): void {
    if (!entity_id) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: entity_id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** "25.6 °C" for a tooltip or a row. */
  private _formatted(
    key: SeneyeKey,
    value: number | null,
    with_unit = true,
  ): string {
    if (value === null) return "—";
    const unit = this._state(key)?.attributes?.unit_of_measurement ?? "";
    const digits =
      key === "nh3" || key === "nh4"
        ? unit === "ppb"
          ? 1
          : 3
        : key === "ph"
          ? 2
          : ["lux", "par", "kelvin"].includes(key)
            ? 0
            : 1;
    return `${value.toFixed(digits)}${unit && unit !== "pH" && with_unit ? " " + unit : ""}`;
  }

  // ── The face ──────────────────────────────────────────────────────────

  /** Ring of a dial: the whole circle, or the share `fill` of it. */
  private _ring(level: Level, fill = 1): TemplateResult {
    const length = 2 * Math.PI * 17;
    return svg`<svg viewBox="0 0 40 40" aria-hidden="true">
      ${
        fill < 1
          ? svg`<circle cx="20" cy="20" r="17" fill="none" stroke="var(--sn-line)" stroke-width="3"></circle>`
          : ""
      }
      <circle class="lv-${level}" cx="20" cy="20" r="17" fill="none"
        stroke="currentColor" stroke-width="3"
        stroke-dasharray="${length * Math.max(0, Math.min(1, fill))} ${length}"
        transform="rotate(-90 20 20)"></circle>
    </svg>`;
  }

  /** Gauge of a dial: the zones of its range and a needle at its value. */
  private _gauge(
    value: number | null,
    zones: number[] | null,
    level: Level,
  ): TemplateResult {
    const r = 17;
    const point = (share: number) => {
      const a = ((GAUGE_FROM + GAUGE_SWEEP * share) * Math.PI) / 180;
      return [20 + r * Math.cos(a), 20 + r * Math.sin(a)];
    };
    const arc = (from: number, to: number, level: Level) => {
      if (to <= from) return svg``;
      const [x1, y1] = point(from);
      const [x2, y2] = point(to);
      const large = (to - from) * GAUGE_SWEEP > 180 ? 1 : 0;
      return svg`<path class="lv-${level}" d="M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}"
        fill="none" stroke="currentColor" stroke-width="4"></path>`;
    };
    // Scale: min..max in the middle, a red end on each side
    const inner = 1 - 2 * GAUGE_END;
    let segments: TemplateResult[];
    let needle: number | null = null;
    if (zones) {
      const [min, low, high, max] = zones;
      const span = max - min || 1;
      const at = (v: number) => GAUGE_END + (inner * (v - min)) / span;
      segments = [
        arc(0, GAUGE_END, "bad"),
        arc(at(min), at(low), "warn"),
        arc(at(low), at(high), "ok"),
        arc(at(high), at(max), "warn"),
        arc(1 - GAUGE_END, 1, "bad"),
      ];
      if (value !== null) {
        const span_all = span / inner;
        const lo = min - GAUGE_END * span_all;
        needle = Math.min(1, Math.max(0, (value - lo) / (span_all || 1)));
      }
    } else {
      // No band: a track of the level Seneye gives, the needle in the middle;
      // a bare track when nothing judges the value
      segments = [arc(0, 1, level)];
      if (value !== null && level !== "none")
        needle = gauge_position(value, null);
    }
    const [nx, ny] = needle === null ? [0, 0] : point(needle);
    return svg`<svg viewBox="0 0 40 40" aria-hidden="true">
      ${segments}
      ${
        needle === null
          ? ""
          : svg`<circle class="sn-needle" cx="${nx}" cy="${ny}" r="3.2" fill="var(--sn-ink)" stroke="#fff" stroke-width="1.2"></circle>`
      }
    </svg>`;
  }

  /** On the left of a dial: the mark of a gauge or the value of a ring
      (what is not in its middle), and the unit. */
  private _mark(key: Reading, style: SeneyeStyle): TemplateResult | string {
    let mark: TemplateResult | string = "";
    if (this._shows("show_icons")) {
      if (style === "rings") mark = html`<b>${this._short(key)}</b>`;
      else if (FACE_ICONS[key])
        mark = html`<ha-icon icon="${FACE_ICONS[key]}"></ha-icon>`;
      else mark = html`<b>${SYMBOLS[key]}</b>`;
    }
    // Room for a few letters only: "µmol/s·m²" is cut to "µmol"
    const unit = this._unit(key).split("/s")[0];
    const text =
      unit && !(key === "ph" && mark)
        ? html`<span class="sn-unit">${unit}</span>`
        : "";
    return mark || text ? html`<div class="sn-mark">${mark}${text}</div>` : "";
  }

  /** The value of a reading in a few characters. */
  private _short(key: Reading): string {
    if (key === "slide") {
      const days = this.slide_days();
      const unit = this._shows("show_units") ? i18n._("seneye_day_short") : "";
      return days === null ? "—" : `${Math.max(0, days)}${unit}`;
    }
    const unit = this._state(key)?.attributes?.unit_of_measurement;
    const { value } = this.reading(key);
    return value === null ? "—" : short_value(key, value, unit);
  }

  /** Unit written with a dial; none when the units are hidden. */
  private _unit(key: Reading): string {
    if (key === "slide" || !this._shows("show_units")) return "";
    // A pH has no unit to speak of: its symbol, once
    return key === "ph"
      ? "pH"
      : (this._state(key)?.attributes?.unit_of_measurement ?? "");
  }

  /** The entity behind a reading. */
  private _key(key: Reading): SeneyeKey {
    return key === "slide" ? "slide_days_left" : key;
  }

  /** Whether the monitor has a reading. */
  private _has(key: Reading): boolean {
    return PRINTED.includes(key) || !!this._get_entities()[this._key(key)];
  }

  /** Name and value of a reading, for a tooltip. */
  private _title(key: Reading): string {
    if (key === "slide") {
      const days = this.slide_days();
      return this._flag("wrong_slide")
        ? i18n._("seneye_wrong_slide")
        : `${i18n._("seneye_slide")}: ${days === null ? "—" : i18n._("seneye_days", { days })}`;
    }
    return `${i18n._("seneye_" + key)}: ${this._formatted(key, this.reading(key).value)}`;
  }

  /** Ring or gauge of a reading, with what stands in its middle. */
  private _drawing(key: Reading, style: SeneyeStyle, level: Level) {
    const icon = FACE_ICONS[key];
    const text = html`<span class="sn-label lv-${level}"
      >${this._short(key)}</span
    >`;
    if (style === "rings") {
      const days = key === "slide" ? this.slide_days() : null;
      const symbol = icon
        ? html`<ha-icon class="lv-${level}" icon="${icon}"></ha-icon>`
        : html`<span class="sn-label lv-${level}">${SYMBOLS[key]}</span>`;
      return html`${this._ring(level, days === null ? 1 : days / SLIDE_LIFE_DAYS)}
      ${this._shows("show_icons") ? symbol : text}`;
    }
    if (key === "slide") return html`${this._ring(level)} ${text}`;
    const { value, zones } = this.reading(key);
    return html`${this._gauge(value, zones, level)}
      <span class="sn-label ${value === null ? "lv-off" : ""}"
        >${value === null ? (SYMBOLS[key] ?? "—") : this._short(key)}</span
      >`;
  }

  private _level(key: Reading): Level {
    return key === "slide"
      ? slide_level(
          this.slide_days(),
          this._flag("slide_expired"),
          this._flag("wrong_slide"),
        )
      : this.reading(key).level;
  }

  private _trend(key: Reading, css: string): TemplateResult | string {
    const trend = key === "slide" ? null : this.reading(key).trend;
    return trend === null
      ? ""
      : html`<ha-icon
          class="${css} trend-${trend}"
          icon="${TREND_ICONS[String(trend) as "1" | "0" | "-1"]}"
        ></ha-icon>`;
  }

  /** A dial: on the face at `place`, else a gauge beside the monitor. */
  private _dial(
    key: Reading,
    place?: { x: number; y: number },
  ): TemplateResult {
    const level = this._level(key);
    const style = place ? this.style_of() : "gauges";
    // The light goes out of its band every night: no blinking for it
    const alert = level === "bad" && !LIGHT_READINGS.includes(key);
    return html`<div
      class="sn-dial ${style} dial-${key} level-${level} ${alert ? "blink-slow" : ""}"
      style="${place ? `left:${place.x}%;top:${place.y}%;width:${FACE.dial}%` : ""}"
      title="${this._title(key)}"
      @click="${() => this._more_info(this._key(key))}"
    >
      ${this._drawing(key, style, level)} ${place ? this._mark(key, style) : ""}
      ${this._trend(key, "sn-trend")}
    </div>`;
  }

  /** Days of slide life left, from its sensor or its expiry date. */
  slide_days(): number | null {
    const days = number_state(this._hass, this._get_entities().slide_days_left);
    if (days !== null) return days;
    const expires = this._state("slide_expires")?.state;
    const at = expires ? Date.parse(expires) : NaN;
    return Number.isFinite(at)
      ? Math.floor((at - Date.now()) / 86400000)
      : null;
  }

  private _small(
    place: { x: number; y: number },
    icon: string,
    level: Level,
    title: string,
    key: SeneyeKey,
    css: string,
  ): TemplateResult {
    return html`<div
      class="sn-small ${css} lv-${level}"
      style="left:${place.x}%;top:${place.y}%;width:${FACE.small}%"
      title="${title}"
      @click="${() => this._more_info(key)}"
    >
      <ha-icon icon="${icon}"></ha-icon>
    </div>`;
  }

  private _render_face(): TemplateResult {
    const disconnected = this._flag("disconnected");
    const stale = this._flag("stale_readings");
    const water = this._flag("out_of_water");
    const maintenance = this._flag("maintenance_active");
    const face = (this.config as any)?.face_img ?? config.face_img;
    return html`<div
      class="sn-pic ${water ? "water" : ""} ${maintenance ? "maintenance" : ""}"
    >
      <img
        class="sn-img"
        alt="${this.device?.name ?? ""}"
        src="${String(face)}"
      />
      ${this._small(
        FACE.power,
        "mdi:power",
        disconnected ? "bad" : "ok",
        i18n._(disconnected ? "seneye_disconnected" : "seneye_connected"),
        "status",
        "sn-power",
      )}
      ${this._small(
        FACE.cloud,
        disconnected ? "mdi:wifi-off" : stale ? "mdi:wifi-alert" : "mdi:wifi",
        disconnected ? "bad" : stale ? "warn" : "ok",
        i18n._(stale ? "seneye_stale" : "seneye_cloud"),
        stale ? "stale_readings" : "last_reading",
        "sn-cloud",
      )}
      ${this._places().face.map((key, i) => this._dial(key, FACE.slots[i]))}
      ${
        water
          ? html`<ha-icon
              class="sn-alert blink"
              icon="mdi:water-off"
              title="${i18n._("seneye_out_of_water")}"
            ></ha-icon>`
          : maintenance
            ? html`<ha-icon
                class="sn-maint"
                icon="mdi:wrench-clock"
                title="${i18n._("seneye_maintenance")}"
              ></ha-icon>`
            : ""
      }
    </div>`;
  }

  // ── Side panel ────────────────────────────────────────────────────────

  /** Readings on the face, and beside the monitor. */
  private _places(): { face: Reading[]; side: Reading[] } {
    const configured = (this.config as any)?.readings;
    const shown = shown_readings(configured).filter((key) => this._has(key));
    return { face: shown.slice(0, FACE_SLOTS), side: shown.slice(FACE_SLOTS) };
  }

  /** Icon before the name of a reading beside the monitor. */
  private _list_icon(key: Reading): TemplateResult | string {
    return this._shows("show_icons")
      ? html`<ha-icon icon="${LIST_ICONS[key]}"></ha-icon>`
      : "";
  }

  private _row(key: Reading): TemplateResult {
    const days = this.slide_days();
    const text =
      key !== "slide"
        ? this._formatted(
            key,
            this.reading(key).value,
            this._shows("show_units"),
          )
        : days === null
          ? "—"
          : i18n._("seneye_days", { days: Math.max(0, days) });
    return html`<div
      class="sn-row row-${key}"
      @click="${() => this._more_info(this._key(key))}"
    >
      ${this._list_icon(key)}
      <span class="sn-name">${i18n._("seneye_" + key)}</span>
      <span class="sn-value">${text}</span>
      ${this._trend(key, "sn-row-trend")}
      ${
        key !== "slide" && this.reading(key).judged
          ? html`<span class="sn-dot lv-${this._level(key)}"></span>`
          : ""
      }
    </div>`;
  }

  /** A gauge beside the monitor, its name and unit under it. */
  private _cell(key: Reading): TemplateResult {
    const unit = key === "ph" ? "" : this._unit(key);
    return html`<div class="sn-cell cell-${key}">
      ${this._dial(key)}
      <span class="sn-name">
        ${this._list_icon(key)}
        ${i18n._("seneye_" + key)}${unit ? html` <i>${unit}</i>` : ""}
      </span>
    </div>`;
  }

  private _side_gauges(): boolean {
    return this.get_config_value("side_style") === "gauges";
  }

  /** The light spectra, or a line telling there is no recent one. */
  private _spectra(): TemplateResult[] {
    if (!this._shows("show_spectrum")) return [];
    const spectra = read_spectra(this._hass, this._spectrum_ids);
    if (spectra.length) return spectra.map((item) => this._spectrum(item));
    const lapsed = lapsed_spectrum(this._hass, this._spectrum_ids);
    if (!lapsed) return [];
    return [
      html`<div
        class="sn-row row-spectrum"
        @click="${() => this._open(lapsed)}"
      >
        ${
          this._shows("show_icons")
            ? html`<ha-icon icon="mdi:chart-bar"></ha-icon>`
            : ""
        }
        <span class="sn-name">${i18n._("seneye_spectrum_light")}</span>
        <span class="sn-value sn-none"
          >${i18n._("seneye_no_recent_reading")}</span
        >
      </div>`,
    ];
  }

  /** The readings beside the monitor, then its light spectrum. */
  private _side(): unknown {
    const spectra = this._spectra();
    const { side } = this._places();
    if (this._side_gauges()) {
      return html`<div class="sn-cells">
          ${side.map((key) => this._cell(key))}
        </div>
        ${spectra}`;
    }
    return [...side.map((key) => this._row(key)), ...spectra];
  }

  /** Red, green and blue shares of the light, as Seneye reports them. */
  private _spectrum(spectrum: SeneyeSpectrum): TemplateResult {
    const { source, channels, measured_at } = spectrum;
    const top = Math.max(
      100,
      ...Object.values(channels).map((channel) => channel.value),
    );
    const at = measured_at ? new Date(measured_at) : null;
    const title = at && !Number.isNaN(at.getTime()) ? at.toLocaleString() : "";
    // With a channel missing, a curve would make its value up: bars then
    if (
      this._spectrum_style() === "curve" &&
      SPECTRUM_CHANNELS.every((name) => channels[name])
    ) {
      return html`<div
        class="sn-spectrum sn-curve spectrum-${source}"
        title="${title}"
      >
        <div class="sn-spectrum-title">
          <ha-icon icon="mdi:chart-bell-curve"></ha-icon>
          <span class="sn-name"
            >${i18n._("seneye_spectrum_raw_" + source)}</span
          >
        </div>
        ${this._curve(spectrum, top)}
      </div>`;
    }
    return html`<div class="sn-spectrum spectrum-${source}" title="${title}">
      <div class="sn-spectrum-title">
        <ha-icon icon="mdi:chart-bar"></ha-icon>
        <span class="sn-name">${i18n._("seneye_spectrum_" + source)}</span>
      </div>
      ${SPECTRUM_CHANNELS.map((name) => {
        const channel = channels[name];
        return html`<div
          class="sn-channel channel-${name}"
          @click="${() => this._open(channel?.entity_id)}"
        >
          <span class="sn-name">${i18n._("seneye_" + name)}</span>
          <span class="sn-bar"
            ><i style="width:${((channel?.value ?? 0) * 100) / top}%"></i
          ></span>
          <span class="sn-value"
            >${channel ? `${channel.value.toFixed(1)} %` : "—"}</span
          >
        </div>`;
      })}
    </div>`;
  }

  /** Curve through the three values, down to 0 at both ends. The values are
   * those of the sensor; the wavelengths and the shape are a drawing. */
  private _curve(
    { source, channels }: SeneyeSpectrum,
    top: number,
  ): TemplateResult {
    const [left, right, high, low] = [24, 232, 20, 104];
    const { from, to } = SPECTRUM_NM;
    const x = (nm: number) =>
      left + ((nm - from) / (to - from)) * (right - left);
    const y = (value: number) =>
      low - (Math.max(0, value) / top) * (low - high);
    const points = (["blue", "green", "red"] as const).map((name) => ({
      name,
      channel: channels[name]!,
      x: x(SPECTRUM_NM[name]),
      y: y(channels[name]!.value),
    }));
    const line = smooth_path([
      [left, low],
      ...points.map((point): [number, number] => [point.x, point.y]),
      [right, low],
    ]);
    const anchors = { blue: "end", green: "middle", red: "start" };
    const gradient = `sn-spectrum-${source}`;
    return html`<svg class="sn-graph" viewBox="0 0 240 122" role="img">
      <defs>
        <linearGradient
          id="${gradient}"
          gradientUnits="userSpaceOnUse"
          x1="${left}"
          x2="${right}"
        >
          ${(
            [
              [from, "#7e57c2"],
              [SPECTRUM_NM.blue, "#1e88e5"],
              [505, "#26a69a"],
              [SPECTRUM_NM.green, "#43a047"],
              [585, "#fdd835"],
              [SPECTRUM_NM.red, "#e53935"],
              [to, "#b71c1c"],
            ] as const
          ).map(
            ([nm, color]) =>
              svg`<stop
                offset="${(nm - from) / (to - from)}"
                stop-color="${color}"
              ></stop>`,
          )}
        </linearGradient>
      </defs>
      ${[0, top / 2, top].map(
        (value) => svg`<line
            class="sn-grid" x1="${left}" x2="${right}"
            y1="${y(value)}" y2="${y(value)}"
          ></line>
          <text class="sn-tick" x="${left - 4}" y="${y(value) + 3}"
            text-anchor="end">${Math.round(value)}</text>`,
      )}
      ${Object.values(SPECTRUM_NM).map(
        (nm) =>
          svg`<text class="sn-tick" x="${x(nm)}" y="117"
            text-anchor="middle">${nm}</text>`,
      )}
      <path class="sn-area" d="${line} Z" fill="url(#${gradient})"></path>
      <path class="sn-line" d="${line}" stroke="url(#${gradient})"></path>
      ${points.map(
        (point) => svg`<g
          class="sn-point channel-${point.name}"
          @click="${() => this._open(point.channel.entity_id)}"
        >
          <circle cx="${point.x}" cy="${point.y}" r="4"></circle>
          <text x="${point.x}" y="${point.y - 8}"
            text-anchor="${anchors[point.name]}"
          >${point.channel.value.toFixed(1)} %</text>
        </g>`,
      )}
    </svg>`;
  }

  private _chips(): TemplateResult[] {
    const chips: TemplateResult[] = [];
    const chip = (text: string, level: Level, key: SeneyeKey) =>
      chips.push(
        html`<span
          class="sn-chip lv-${level} chip-${key}"
          @click="${() => this._more_info(key)}"
          >${text}</span
        >`,
      );
    if (this._flag("disconnected"))
      chip(i18n._("seneye_disconnected"), "bad", "disconnected");
    else if (this._flag("stale_readings"))
      chip(i18n._("seneye_stale"), "warn", "stale_readings");
    if (this._flag("out_of_water"))
      chip(i18n._("seneye_out_of_water"), "bad", "out_of_water");
    if (this._flag("wrong_slide"))
      chip(i18n._("seneye_wrong_slide"), "bad", "wrong_slide");
    else if (this._flag("slide_expired"))
      chip(i18n._("seneye_slide_expired"), "bad", "slide_expired");
    if (this._flag("maintenance_active"))
      chip(i18n._("seneye_maintenance"), "off", "maintenance_active");
    return chips;
  }

  override render(): TemplateResult {
    if (this.isEditorMode) {
      return this.renderEditor();
    }
    this.update_config();
    this.to_render = false;

    if (this.is_disabled()) {
      return html`<div class="sn-root disabled">
        <div class="sn-stage">
          <img
            class="sn-img"
            alt=""
            src="${String(this.config?.background_img ?? config.background_img)}"
            style="filter: grayscale(80%);max-width:120px"
          />
          <p class="disabled_in_ha">${i18n._("disabledInHa")}</p>
        </div>
      </div>`;
    }

    return html`<div class="sn-root">
      ${this._render_elements(true)}
      <div class="sn-stage">${this._render_face()}</div>
      <div class="sn-panel">
        <div class="sn-title">
          <span>${this.device?.name ?? ""}</span>${this._chips()}
        </div>
        ${this._side()}
      </div>
    </div>`;
  }

  // ── Editor ────────────────────────────────────────────────────────────

  override renderEditor(): TemplateResult {
    if (this.is_disabled()) {
      return html``;
    }
    this.update_config();
    const current = this.style_of();
    return html`<form class="sn-editor">
      ${this._editor_common()}
      <label for="display_style">${i18n._("seneye_display_style")}</label>
      <select
        id="display_style"
        @change="${(e: Event) =>
          this.set_config_value(
            "display_style",
            (e.target as HTMLSelectElement).value,
          )}"
      >
        ${SENEYE_STYLES.map(
          (style) =>
            html`<option value="${style}" ?selected="${style === current}">
              ${i18n._("seneye_style_" + style)}
            </option>`,
        )}
      </select>
      <div class="sn-option">
        <label for="side_style">${i18n._("seneye_side_style")}</label>
        <select
          id="side_style"
          @change="${(e: Event) =>
            this.set_config_value(
              "side_style",
              (e.target as HTMLSelectElement).value,
            )}"
        >
          ${SIDE_STYLES.map(
            (style) =>
              html`<option
                value="${style}"
                ?selected="${(style === "gauges") === this._side_gauges()}"
              >
                ${i18n._("seneye_style_" + style)}
              </option>`,
          )}
        </select>
      </div>
      <div class="sn-option">
        ${this._check("show_icons")}${this._check("show_units")}
      </div>
      ${
        spectrum_entities(this._hass, this._device_ids()).length
          ? html`<div class="sn-option">
              ${this._check("show_spectrum")}
              ${
                this._shows("show_spectrum")
                  ? html`<select
                      id="spectrum_style"
                      aria-label="${i18n._("seneye_show_spectrum")}"
                      @change="${(e: Event) =>
                        this.set_config_value(
                          "spectrum_style",
                          (e.target as HTMLSelectElement).value,
                        )}"
                    >
                      ${SPECTRUM_STYLES.map(
                        (style) =>
                          html`<option
                            value="${style}"
                            ?selected="${style === this._spectrum_style()}"
                          >
                            ${i18n._("seneye_spectrum_style_" + style)}
                          </option>`,
                      )}
                    </select>`
                  : ""
              }
            </div>`
          : ""
      }
      ${this._readings_editor()} ${this._bands_editor()}
    </form>`;
  }

  /** The readings the monitor has: shown or not, and their order. */
  private _readings_editor(): TemplateResult {
    const configured = (this.config as any)?.readings;
    const all = shown_readings(configured);
    const shown = all.filter((key) => this._has(key));
    const hidden = READINGS.filter((k) => this._has(k) && !all.includes(k));
    // What this monitor does not have keeps its place, last
    const write = (keys: Reading[]) => {
      this.set_config_value("readings", [
        ...keys,
        ...all.filter((key) => !this._has(key)),
      ]);
      this.requestUpdate();
    };
    const row = (key: Reading, mover: unknown = "", index = -1) =>
      html`<div class="sn-reading reading-${key}">
        ${mover}
        <label
          ><input
            type="checkbox"
            .checked="${index >= 0}"
            @change="${() =>
              write(
                index >= 0 ? shown.filter((k) => k !== key) : [...shown, key],
              )}"
          />${i18n._("seneye_" + key)}</label
        >
        ${
          index < 0
            ? ""
            : html`<span class="sn-place"
                >${i18n._(index < FACE_SLOTS ? "seneye_on_face" : "seneye_beside")}</span
              >`
        }
      </div>`;
    return html`<div class="sn-option sn-readings">
      ${sortable_rows(shown, row, (from, to) => {
        const keys = [...shown];
        keys.splice(to, 0, ...keys.splice(from, 1));
        write(keys);
      })}
      ${hidden.map((key) => row(key))}
      ${
        Array.isArray(configured)
          ? html`<button
              type="button"
              class="reset"
              @click="${() => {
                this.set_config_value("readings", undefined);
                this.requestUpdate();
              }}"
            >
              ↺ ${i18n._("parameters_editor_reset")}
            </button>`
          : ""
      }
    </div>`;
  }

  /** Check box of an option that is on by default. */
  private _check(
    option: "show_icons" | "show_units" | "show_spectrum",
  ): TemplateResult {
    return html`<label class="sn-check"
      ><input
        type="checkbox"
        id="${option}"
        .checked="${this._shows(option)}"
        @change="${(e: Event) =>
          this.set_config_value(
            option,
            (e.target as HTMLInputElement).checked,
          )}"
      />${i18n._("seneye_" + option)}</label
    >`;
  }

  /** The water of the monitor and the bounds of each of its readings. */
  private _bands_editor(): TemplateResult {
    const water = parse_water(this.get_config_value("water")) ?? "";
    const waters: Record<string, string> = {
      "": i18n._("water_auto"),
      marine: i18n._("water_marine"),
      freshwater: i18n._("water_freshwater"),
    };
    const user = (this.config as any)?.ranges ?? {};
    const entities = this._get_entities();
    return html`<div class="sn-option">
        <label for="water">${i18n._("water_bands")}</label>
        <select
          id="water"
          @change="${(e: Event) =>
            this.set_config_value(
              "water",
              (e.target as HTMLSelectElement).value,
            )}"
        >
          ${["", ...WATERS].map(
            (w) =>
              html`<option value="${w}" ?selected="${w === water}">
                ${waters[w]}
              </option>`,
          )}
        </select>
      </div>
      ${RANGED_READINGS.filter((key) => entities[key]).map((key) => {
        const zones: number[] = user[key] ?? this._zones(key) ?? [];
        const unit = this._state(key)?.attributes?.unit_of_measurement ?? "";
        return html`<div class="sn-bounds bounds-${key}">
          <span
            >${i18n._("seneye_" + key)}${unit && unit !== "pH" ? ` (${unit})` : ""}</span
          >
          ${["lv-bad", "lv-warn", "lv-ok", "lv-warn"].map(
            (level, i) =>
              html`<i class="sn-dot ${level}"></i
                ><input
                  type="number"
                  step="any"
                  .value="${zones[i] === undefined ? "" : String(zones[i])}"
                  @change="${(e: Event) =>
                    this._set_bound(
                      key,
                      zones,
                      i,
                      (e.target as HTMLInputElement).value,
                    )}"
                />`,
          )}<i class="sn-dot lv-bad"></i>
          <button
            type="button"
            title="${i18n._("parameters_editor_reset")}"
            ?disabled="${!user[key]}"
            @click="${() => this._set_ranges(key, null)}"
          >
            ↺
          </button>
        </div>`;
      })}`;
  }

  /**
   * Change one bound of a reading, the others keeping what is shown. Bounds
   * left out of order by the change are pushed along with it, so that a band
   * can be moved one field at a time.
   */
  private _set_bound(
    key: SeneyeKey,
    shown: number[],
    index: number,
    value: string,
  ): void {
    const typed = Number(value);
    if (value === "" || !Number.isFinite(typed)) return;
    this._set_ranges(
      key,
      [0, 1, 2, 3].map((i) => {
        const bound = i === index ? typed : (shown[i] ?? typed);
        return i < index ? Math.min(bound, typed) : Math.max(bound, typed);
      }),
    );
  }

  /** Write the bounds of a reading, or drop them (null). */
  private _set_ranges(key: SeneyeKey, bounds: number[] | null): void {
    const ranges = { ...((this.config as any)?.ranges ?? {}) };
    if (bounds) ranges[key] = bounds;
    else delete ranges[key];
    this.set_config_value("ranges", ranges);
    this.requestUpdate();
  }
}

export default Seneye;
