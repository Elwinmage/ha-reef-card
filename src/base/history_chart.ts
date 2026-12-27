/**
 * Implement a history chart drawn on a canvas, in the visual language of the
 * schedule element: light panel, grid, hour labels on the x axis and value
 * labels on the y axis.
 *
 * Reads the recorder through the `history/history_during_period` websocket
 * command. Unlike a native `hui-statistics-graph-card` it carries no card
 * chrome and, above all, no minimum height: it fills whatever box the mapping
 * gives it, however small, so the layout holds at every card width.
 *
 * Example: today's ATO consumption against its daily average
 *
 *   today_usage_chart: {
 *     name: "today_volume_usage",
 *     type: "history-chart",
 *     window: "today",
 *     unit: " mL",
 *     entities: [
 *       { entity: "today_volume_usage", color: COLOR_ORANGE_HEX, fill: true },
 *       { entity: "daily_volume_average", color: COLOR_RS_HEX },
 *     ],
 *     bg_color: "255,255,255,0.35",
 *     css: {
 *       position: "absolute",
 *       top: "62%",
 *       left: "64%",
 *       width: "34%",
 *       height: "22%",
 *     },
 *   }
 *
 * Configuration:
 *   entities       series to draw. Each is a translation key, or an object
 *                  `{ entity, color, fill, fill_color, stroke_width }`. When
 *                  absent, the element's own `name` is the single series.
 *   window         "today" spans the calendar day, local midnight to local
 *                  midnight, with the curve growing across it as the day goes
 *                  on. "rolling" (the default) spans the last `hours` hours,
 *                  so the newest sample always sits on the right edge.
 *   hours          size of the rolling window, in hours (default 24). Ignored
 *                  when `window` is "today".
 *   unit           suffix appended to the y axis labels
 *   font_size      axis label size in pixels (default 9). A box narrower than
 *                  160px drops two pixels off it, down to a floor of 6, so a
 *                  small overlay stays legible without being reconfigured.
 *   bg_color       "r,g,b,a" panel behind the chart, omitted when unset
 *   colors.line    stroke used by a series that declares no colour
 *   colors.fill    area colour used by a series whose `fill` is true, or by
 *                  the single-series form
 *   stroke_width   default line thickness in pixels (default 2)
 *   baseline       "zero" makes the vertical scale start at 0 rather than at
 *                  the lowest sample, which is what a consumption counter
 *                  wants (default "zero"; use "min" for a temperature)
 *   step           true draws a staircase, right for a counter that jumps at
 *                  each dose (default true)
 *   hide_empty     true to hide the whole chart (no blank panel) while no
 *                  series has anything to draw, e.g. a reading never recorded
 *                  yet in a dialog (default false)
 *   min_points     below this many samples a series is not drawn (default 1).
 *                  One is enough: a counter holds its value between changes,
 *                  so a lone sample is an honest flat line, and a day that has
 *                  seen a single fill would otherwise draw nothing at all.
 *   refresh        seconds between two reads at most (default 60, or 1 in
 *                  demo mode where the whole point is to move)
 *   periods        hours the user can pick from, as buttons over the chart;
 *                  the first one is shown first unless `hours` says otherwise
 *   more_info      true to add a button opening the more-info dialog of the
 *                  first series
 *   zones          true to draw the five level bands behind the curves, from
 *                  the `ranges` attribute of the first series (`[acceptable
 *                  low, desired low, desired high, acceptable high]`), or
 *                  those four bounds given directly. Bottom to top: danger,
 *                  acceptable, desired, acceptable, danger. The vertical
 *                  scale then always shows the acceptable span, with a margin
 *                  of danger on both sides.
 *                  For a first series without any, the name of a method of
 *                  the device returning them, in the unit of the series.
 *   zone_alpha     opacity of the bands (default 0.3)
 *   points_attribute  name of an attribute of the series' entities holding
 *                  the samples themselves, as a list of `{ at, value }` (the
 *                  test results of a ReefDose head). The recorder is not read:
 *                  a sample added in the past, corrected or deleted shows at
 *                  once, which a recorded state history cannot do.
 *   demo_seconds   demo aid, off by default. Compresses time: the last N real
 *                  seconds of recorded history are stretched across the whole
 *                  `window`, so a 24h axis fills in 30s. The recorder cannot
 *                  be back-dated, so this is the only way to film a day of
 *                  history without waiting one. The clock is anchored on the
 *                  oldest sample in that rolling window, not on when the card
 *                  was opened, so it works whenever the writes start.
 *
 * All series share one vertical scale, anchored on the highest value seen
 * across them. Per-series scales would make two unrelated curves look
 * comparable, which is the whole reason to put them on the same chart.
 */

//----------------------------------------------------------------------------//
//   IMPORT
//----------------------------------------------------------------------------//
import { html, nothing, TemplateResult } from "lit";
import type { CSSResultGroup } from "lit";
import { property, state } from "lit/decorators.js";

import { MyElement } from "./element";
import i18n from "../translations/myi18n";
import type { HassConfig } from "../types/index";

import style_history_chart from "./history_chart.styles";
import style_animations from "../utils/animations.styles";
import { BAR_ZONES, entity_ranges, parse_ranges } from "../utils/levels";

//----------------------------------------------------------------------------//

/** One recorder sample: a numeric value at a moment in time. */
export interface HistoryPoint {
  t: number;
  v: number;
  /** Extremes of the period the sample sums up (statistics, `extremes`). */
  min?: number;
  max?: number;
}

/** One curve: the entity it came from, how to draw it, and its samples. */
export interface HistorySeries {
  entity_id: string;
  color: string;
  fill: string;
  stroke_width: number;
  points: HistoryPoint[];
}

/** The shared scale every series is projected onto. */
export interface ChartScale {
  first: number;
  span: number;
  low: number;
  range: number;
}

// Same proportions as the schedule element, so both charts read alike. The
// two gutters holding labels are derived from the font size instead, so a
// larger font does not spill out of the box.
const PADDING_TOP = 6;
const PADDING_RIGHT = 4;
/** Gap between a y label and the axis it belongs to. */
const LABEL_GAP = 3;
/** Below this width the chart is treated as an overlay: fewer, smaller marks. */
const NARROW_WIDTH = 160;
/** Above this many hours, read statistics rather than every state change. */
const STATISTICS_ABOVE_HOURS = 48;

/**
 * Above this many hours, read hourly statistics: Home Assistant only keeps
 * the five-minute ones for ten days.
 */
const HOURLY_ABOVE_HOURS = 240;

/** Most y ticks ever drawn: a safety cap on the tick loops. */
const MAX_TICKS = 50;
/** Statistics move every five minutes: reading them more often is wasted. */
const STATISTICS_REFRESH_S = 300;
/** Above this many hours, the x axis is marked with days rather than hours. */
const DAY_MARKS_ABOVE_HOURS = 48;
/** Level bands, bottom to top, when `zones` is on (symmetrical). */
const ZONE_COLORS: readonly string[] = BAR_ZONES;
/** Share of the acceptable span shown as danger above and below it. */
const ZONE_MARGIN = 0.25;

export class HistoryChart extends MyElement {
  static override styles: CSSResultGroup = [
    style_animations,
    style_history_chart,
  ];

  /** Curves currently drawn, in declaration order. */
  @property({ attribute: false }) series: HistorySeries[] = [];

  /** Hours picked with the period buttons, over the configured ones. */
  @state() private _period: number | null = null;

  /** Epoch ms of the last completed read, to honour `refresh`. */
  private _last_fetch = 0;
  /** Attribute samples last drawn, to redraw only when they change. */
  private _attribute_signature = "";

  /** Guards against two reads overlapping when states arrive in bursts. */
  private _fetching = false;

  /** The drawing surface, grabbed on first update. */
  private _canvas: HTMLCanvasElement | null = null;

  /** Follows the box so a percentage-sized chart redraws when it changes. */
  private _ro: ResizeObserver | null = null;

  /** Wall-clock instant the demo compression started from. */
  private _demo_start = 0;

  /**
   * Start reading as soon as the element is on screen.
   */
  override connectedCallback(): void {
    super.connectedCallback();
    void this.fetch_history();
  }

  /**
   * Re-read when any drawn entity moves.
   *
   * The base setter only re-renders, which would redraw the same samples. A
   * counter such as `today_volume_usage` changes exactly when a new point
   * exists, so the states themselves are the right trigger — no polling timer.
   * Every series is watched, not just the element's own `stateObj`: a second
   * curve must refresh even when the first one is idle.
   */
  override set hass(obj: HassConfig) {
    const previous = this._states_signature();
    super.hass = obj;
    if (this.conf?.points_attribute) {
      // Samples kept in an attribute: nothing to fetch, read at each update
      this._read_attribute_points();
      return;
    }

    // `_last_fetch` stays 0 until a read succeeds, so this keeps retrying
    // until the chart has something to draw.
    //
    // The signature alone is not enough on a cold start. The first hass
    // arrives before the device has resolved its entity registry, so
    // entity_ids() is empty and the signature is "" on both sides of the
    // assignment -- no fetch. Once the registry lands, the signature is
    // computed from resolved entities before *and* after, so it only differs
    // when a state actually moved. On a quiet device nothing moves, and the
    // chart stayed blank until the page was reloaded.
    if (this._last_fetch === 0 || this._states_signature() !== previous) {
      void this.fetch_history();
    }
  }

  override get hass(): HassConfig {
    return this._hass;
  }

  /**
   * Take the samples of every series from `points_attribute`, a list of
   * `{ at, value }` on its entity, clipped to the window.
   */
  private _read_attribute_points(): void {
    const attribute = this.conf.points_attribute;
    const hass: any = this._hass;
    const wanted = this.series_config();
    const span = this.fetch_window();
    // The period, not the window start: a rolling window moves every
    // millisecond, the samples do not
    const signature = JSON.stringify([
      this.hours,
      wanted.map((s) => hass?.states?.[s.entity_id]?.attributes?.[attribute]),
    ]);
    if (signature === this._attribute_signature) {
      return;
    }
    this._attribute_signature = signature;
    for (const s of wanted) {
      s.points = HistoryChart.parse_attribute_points(
        hass?.states?.[s.entity_id]?.attributes?.[attribute],
      ).filter((point) => point.t >= span.start);
    }
    this.series = wanted;
    this._last_fetch = Date.now();
  }

  /**
   * Samples of an attribute holding `{ at, value }` items.
   * @param raw: the attribute
   * @return the numeric samples, oldest first
   */
  static parse_attribute_points(raw: any): HistoryPoint[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const points: HistoryPoint[] = [];
    for (const item of raw) {
      const t = Date.parse(item?.at);
      const v = Number(item?.value);
      if (Number.isFinite(t) && item?.value !== null && Number.isFinite(v)) {
        points.push({ t, v });
      }
    }
    points.sort((a, b) => a.t - b.t);
    return points;
  }

  /**
   * Build a signature of the current states of every configured series.
   * @return a string that changes whenever one of them changes
   */
  private _states_signature(): string {
    const hass: any = this._hass;
    if (!hass?.states) {
      return "";
    }
    return this.entity_ids()
      .map((id) => hass.states[id]?.state ?? "")
      .join("|");
  }

  /**
   * Number of hours of history to draw.
   */
  get hours(): number {
    const raw = Number(this._period ?? this.conf?.hours);
    return Number.isFinite(raw) && raw > 0 ? raw : 24;
  }

  /**
   * Axis label size in pixels for a given box width.
   *
   * @param width: the width of the whole chart box
   * @return the font size to draw the labels at
   */
  font_size(width: number): number {
    const base = Number(this.conf?.font_size);
    const size = Number.isFinite(base) && base > 0 ? base : 9;
    // A narrow overlay gets a smaller font rather than fewer pixels of chart:
    // shrinking the labels buys back more room than dropping a grid line.
    return width < NARROW_WIDTH ? Math.max(6, size - 2) : size;
  }

  /**
   * Number of real seconds a full window is compressed into, 0 when off.
   */
  get demo_seconds(): number {
    const raw = Number(this.conf?.demo_seconds);
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }

  /**
   * The real interval to read from the recorder.
   *
   * In demo mode this is the handful of seconds since the element appeared,
   * not the displayed window: the recorder holds nothing older, because the
   * data is being written live and history cannot be back-dated.
   *
   * @return the first and last instant to ask the recorder for
   */
  fetch_window(): { start: number; end: number } {
    const demo = this.demo_seconds;
    if (demo === 0) {
      return this.display_window();
    }
    // Rolling, not anchored on when the card was opened. A fixed anchor only
    // worked if the writes began within `demo` seconds of the dashboard
    // loading; open the page first and start the script five minutes later,
    // and every sample lands past the end of the compressed day, clamped onto
    // the right edge — a vertical line nobody can see.
    const now = Date.now();
    return { start: now - demo * 1000, end: now };
  }

  /**
   * Project a real instant onto the displayed axis.
   *
   * Identity outside demo mode. Inside it, the real seconds elapsed are
   * stretched by `window span / demo_seconds`, which is what turns half a
   * minute of live writes into a full day on screen.
   *
   * @param stamp: a wall-clock instant
   * @return where it belongs on the axis
   */
  compress(stamp: number): number {
    const demo = this.demo_seconds;
    if (demo === 0) {
      return stamp;
    }
    const axis = this.display_window();
    const factor = (axis.end - axis.start) / (demo * 1000);
    const placed = axis.start + (stamp - this._demo_start) * factor;
    // Clamped to the axis: the recorder stores whole seconds, so a sample
    // written a few hundred milliseconds before the demo started comes back
    // rounded down, and the factor turns that into a point drawn an hour off
    // the left edge.
    return Math.min(axis.end, Math.max(axis.start, placed));
  }

  /**
   * The instant a curve should be held out to.
   *
   * @return the right-hand end of the drawn data, on the axis
   */
  present(): number {
    const fetched = this.fetch_window();
    return Math.min(this.compress(fetched.end), this.display_window().end);
  }

  /**
   * The span the x axis covers, which is not the span of the samples.
   *
   * In "today" mode the axis is pinned to the calendar day so the curve grows
   * from left to right as the day goes on, the way the schedule element
   * reads. Deriving the span from the samples instead would keep rescaling
   * the axis and make the newest point sit on the right edge at every hour of
   * the day — which is what a rolling window is for, and a poor way to show a
   * daily counter.
   *
   * @return the first and last instant the axis represents
   */
  display_window(): { start: number; end: number } {
    const now = Date.now();
    if (this.conf?.window === "today") {
      const midnight = new Date(now);
      midnight.setHours(0, 0, 0, 0);
      const start = midnight.getTime();
      return { start, end: start + 24 * 3600 * 1000 };
    }
    return { start: now - this.hours * 3600 * 1000, end: now };
  }

  /**
   * Resolve the configured series into drawable descriptors.
   *
   * Accepts a bare translation key, an object, or no `entities` at all — in
   * which case the element's own `name` is the single series, which keeps the
   * simple one-curve form working unchanged.
   *
   * @return one descriptor per series that resolves to a real entity
   */
  series_config(): HistorySeries[] {
    const raw = this.conf?.entities;
    const declared: any[] = Array.isArray(raw)
      ? raw
      : [{ entity: this.conf?.name }];

    const default_color = this.conf?.colors?.line || "currentColor";
    const default_fill = this.conf?.colors?.fill ?? "none";
    const default_width = Number(this.conf?.stroke_width ?? 2);

    const out: HistorySeries[] = [];
    for (const item of declared) {
      const key = typeof item === "string" ? item : item?.entity;
      if (!key) {
        continue;
      }
      // A key naming an entity the device does not expose is skipped rather
      // than fatal: a mapping is written for the full entity set, and a
      // firmware that omits one sensor must not blank the whole chart.
      const entity_id = this.resolve_entity_id(key);
      if (!entity_id) {
        continue;
      }
      const conf = typeof item === "string" ? {} : item;
      out.push({
        entity_id,
        color: conf.color || default_color,
        fill: HistoryChart.series_fill(conf, default_fill, Array.isArray(raw)),
        stroke_width: Number(conf.stroke_width ?? default_width),
        points: [],
      });
    }
    return out;
  }

  /**
   * Decide the area colour of one series.
   *
   * Three curves stacked on filled areas hide each other, so in the
   * multi-series form a series is only filled when it asks to be. The
   * single-series form keeps filling from `colors.fill` alone, which is how it
   * behaved before several series were allowed.
   *
   * @param conf: the series configuration, `{}` for a bare translation key
   * @param default_fill: the chart-level `colors.fill`
   * @param multi: whether an `entities` list was declared
   * @return a fill colour, or "none"
   */
  static series_fill(conf: any, default_fill: string, multi: boolean): string {
    if (conf.fill_color) {
      return conf.fill_color;
    }
    if (conf.fill === true) {
      return default_fill;
    }
    return multi ? "none" : default_fill;
  }

  /**
   * Turn a translation key into a real entity_id.
   *
   * Falls back to the element's own stateObj so a single-series chart still
   * works on an element whose device lookup is unavailable.
   * @param key: the translation key from the mapping
   * @return the entity_id, or null when it cannot be resolved
   */
  resolve_entity_id(key: string): string | null {
    const resolved = (this.device as any)?.get_entity?.(key)?.entity_id;
    if (resolved) {
      return resolved;
    }
    if (key === this.conf?.name && this.stateObj?.entity_id) {
      return this.stateObj.entity_id;
    }
    // A series can name an entity of another integration, picked by the user
    // in the card editor: it has no translation key, so the entity_id itself
    // is the key. Checked after the registry so a translation key always wins.
    if (this._hass?.states?.[key]) {
      return key;
    }
    return null;
  }

  /**
   * Entity ids of every configured series.
   */
  entity_ids(): string[] {
    return this.series_config().map((s) => s.entity_id);
  }

  /**
   * Read the recorder for the configured window.
   *
   * Every series is asked for in a single websocket call: the command takes a
   * list, and two round trips for two curves of the same chart would be
   * wasteful and could return misaligned windows.
   *
   * Never throws: a missing recorder, a websocket refusal or an entity with no
   * history all end up as an empty chart rather than a broken card.
   */
  async fetch_history(): Promise<void> {
    if (this.conf?.points_attribute) {
      this._attribute_signature = "";
      this._read_attribute_points();
      return;
    }
    const wanted = this.series_config();
    const hass: any = this._hass;
    if (wanted.length === 0 || typeof hass?.callWS !== "function") {
      return;
    }

    const now = Date.now();
    if (this._demo_start === 0) {
      this._demo_start = now;
    }
    // A demo that only redraws once a minute does not move; the whole point
    // is a curve growing on screen.
    const hours = this.hours;
    const statistics = hours > STATISTICS_ABOVE_HOURS;
    const default_refresh =
      this.demo_seconds > 0 ? 1 : statistics ? STATISTICS_REFRESH_S : 60;
    const refresh = Number(this.conf?.refresh ?? default_refresh) * 1000;
    if (this._fetching || now - this._last_fetch < refresh) {
      return;
    }
    this._fetching = true;

    try {
      const span = this.fetch_window();
      // Never ask beyond the present: the recorder has nothing there, and a
      // "today" window runs to tomorrow's midnight.
      const end = new Date(Math.min(now, span.end));
      const start = new Date(span.start);
      const ids = wanted.map((s) => s.entity_id);
      let parsed = statistics
        ? await this._read_statistics(hass, ids, start, end)
        : [];
      if (!parsed.flat().length) {
        // Also what an entity without statistics falls back on
        const answer = await hass.callWS({
          type: "history/history_during_period",
          start_time: start.toISOString(),
          end_time: end.toISOString(),
          entity_ids: ids,
          // The chart only needs numbers: skipping attributes keeps the
          // payload small on entities that have been updating all day.
          minimal_response: true,
          no_attributes: true,
          // Every recorded change, not the "significant" subset: this is a
          // numeric curve, and the filter defaults to true.
          significant_changes_only: false,
        });
        parsed = ids.map((id) => HistoryChart.parse_history(answer, id));
      }

      if (this.demo_seconds > 0) {
        // Anchored on the oldest sample in the rolling window, so the curve
        // starts at the left edge as soon as the writes begin and only fills
        // the axis once `demo_seconds` of them exist. Falling back to the
        // window start keeps an empty read from moving the anchor.
        const oldest = parsed
          .flat()
          .reduce(
            (acc, point) => Math.min(acc, point.t),
            Number.POSITIVE_INFINITY,
          );
        // Clamped into the window. `include_start_time_state` defaults to
        // true, so the first row carries the state in force when the window
        // opened — timestamped whenever it last changed, possibly hours ago.
        // Anchoring on that would stretch the compression over those hours
        // and squeeze every real sample onto the right edge.
        this._demo_start = Math.max(
          span.start,
          Number.isFinite(oldest) ? oldest : span.start,
        );
      }

      wanted.forEach((s, index) => {
        // parsed was built by mapping over `wanted`, so the index always
        // resolves; the cast avoids a guard that can never fire.
        const points = parsed[index] as HistoryPoint[];
        // Compressed on the way in, so everything downstream — the scale, the
        // staircase, the hold-to-now — works on axis time and needs no
        // knowledge of the demo mode.
        s.points =
          this.demo_seconds > 0
            ? points.map((point) => ({ t: this.compress(point.t), v: point.v }))
            : points;
      });
      this.series = wanted;
      this._last_fetch = Date.now();
      if (this.conf?.debug) {
        // `debug: true` in the mapping prints what was resolved and how much
        // came back, which is the only way to tell an unresolved entity from
        // an empty recorder without a debugger.
        console.info(
          "history-chart",
          start.toISOString(),
          "->",
          end.toISOString(),
          wanted.map((s) => `${s.entity_id}: ${s.points.length} point(s)`),
        );
      }
    } catch (err) {
      // Recorder disabled, entities excluded from it, or the socket dropped.
      console.debug("history-chart: no history", err);
      this.series = [];
    } finally {
      this._fetching = false;
    }
    // Another period was picked during the read: it answered the old one
    if (this.hours !== hours) {
      this._last_fetch = 0;
      await this.fetch_history();
    }
  }

  /**
   * Read the statistics of a long window (every five minutes, or every hour
   * past what the recorder keeps of those): a week of every state change
   * would be thousands of points per curve.
   *
   * @return the samples of each entity
   */
  private async _read_statistics(
    hass: any,
    ids: string[],
    start: Date,
    end: Date,
  ): Promise<HistoryPoint[][]> {
    const answer = await hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      statistic_ids: ids,
      period: this.hours > HOURLY_ABOVE_HOURS ? "hour" : "5minute",
      types: this.conf?.extremes ? ["mean", "min", "max"] : ["mean"],
    });
    return ids.map((id) => HistoryChart.parse_statistics(answer, id));
  }

  /**
   * Turn a statistics answer into usable samples.
   *
   * @param answer: the raw websocket answer
   * @param entity_id: the entity the samples belong to
   * @return the samples, oldest first
   */
  static parse_statistics(answer: any, entity_id: string): HistoryPoint[] {
    const rows = answer?.[entity_id];
    if (!Array.isArray(rows)) {
      return [];
    }
    const points: HistoryPoint[] = [];
    for (const row of rows) {
      const t = new Date(row?.start).getTime();
      const v = row?.mean;
      if (Number.isFinite(t) && typeof v === "number") {
        const point: HistoryPoint = { t, v };
        if (typeof row.min === "number") point.min = row.min;
        if (typeof row.max === "number") point.max = row.max;
        points.push(point);
      }
    }
    return points.sort((a, b) => a.t - b.t);
  }

  /** Show another period. */
  select_period(hours: number): void {
    this._period = hours;
    this._last_fetch = 0;
    void this.fetch_history();
  }

  /** Open the more-info dialog of the first series. */
  open_more_info(): void {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId: this.entity_ids()[0] },
      }),
    );
  }

  /**
   * Turn a websocket answer into usable samples.
   *
   * The compressed format gives `s` for the state and `lu` for the epoch in
   * seconds; older cores answer with `state` and `last_updated`. Both are
   * accepted, and anything not parsable as a number is dropped — `unknown`
   * and `unavailable` are states a numeric sensor does reach.
   *
   * @param answer: the raw websocket answer
   * @param entity_id: the entity the samples belong to
   * @return the samples, oldest first
   */
  static parse_history(answer: any, entity_id: string): HistoryPoint[] {
    const rows = answer?.[entity_id];
    if (!Array.isArray(rows)) {
      return [];
    }
    const points: HistoryPoint[] = [];
    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const raw = "s" in row ? row.s : row.state;
      const value = Number(raw);
      if (!Number.isFinite(value)) continue;
      const stamp =
        "lu" in row ? Number(row.lu) * 1000 : Date.parse(row.last_updated);
      if (!Number.isFinite(stamp)) continue;
      points.push({ t: stamp, v: value });
    }
    points.sort((a, b) => a.t - b.t);
    return points;
  }

  /**
   * Bounds of the level bands, when `zones` asks for them.
   *
   * @return [acceptable low, desired low, desired high, acceptable high], or
   *   null when zones are off or no usable bounds are known
   */
  zone_ranges(): number[] | null {
    const zones = this.conf?.zones;
    if (!zones) {
      return null;
    }
    if (Array.isArray(zones)) {
      return parse_ranges(zones);
    }
    if (typeof zones === "string") {
      return parse_ranges((this.device as any)?.[zones]?.());
    }
    // Read from the entity: raw device bounds, brought to its displayed unit
    const first = this.series[0]?.entity_id;
    return first
      ? entity_ranges((this._hass as any)?.states?.[first] ?? null)
      : null;
  }

  /**
   * Compute the scale shared by every drawable series.
   *
   * The time span and the vertical range are taken across all series at once:
   * per-series scales would line up two unrelated curves as if they were
   * comparable, which is exactly the mistake a shared chart invites.
   *
   * @param drawable: the series that have enough samples
   * @return the projection parameters
   */
  build_scale(drawable: HistorySeries[]): ChartScale {
    const values = drawable.flatMap((s) => s.points.map((p) => p.v));
    // The horizontal axis comes from the configured window, not from the
    // samples: a day that has only run to 17h must still show its full 24
    // hours, with the curve stopping where the data stops.
    const window = this.display_window();
    const first = window.start;
    // A window of zero length would divide by zero; draw it flat instead.
    const span = window.end - first || 1;
    let high = Math.max(...values);
    let low =
      this.conf?.baseline === "min"
        ? Math.min(...values)
        : Math.min(0, ...values);
    const zones = this.zone_ranges();
    if (zones) {
      // The whole acceptable span stays in view, with some danger around it,
      // so a reading is always seen against its bounds.
      const margin = (zones[3]! - zones[0]!) * ZONE_MARGIN || 1;
      low = Math.min(...values, zones[0]! - margin);
      high = Math.max(...values, zones[3]! + margin);
    }
    // Same guard vertically: a counter that never moved is a flat line, not a
    // division by zero. A spread that is only floating-point noise counts as
    // flat too: statistics means of a steady probe come back as 7.8 and
    // 7.800000000000001, and a tick step smaller than the precision of the
    // values never moves the tick loops forward (the page froze).
    const raw = high - low;
    const noise = Math.max(Math.abs(high), Math.abs(low)) * 1e-9;
    const range = Number.isFinite(raw) && raw > noise ? raw : 1;
    return { first, span, low, range };
  }

  /**
   * Series with enough samples to be worth drawing.
   */
  drawable_series(): HistorySeries[] {
    const min_points = Math.max(1, Number(this.conf?.min_points ?? 1));
    return this.series.filter((s) => s.points.length >= min_points);
  }

  /**
   * Pick a round step between two grid lines.
   *
   * Borrowed from the schedule element so both charts land on the same kind of
   * numbers rather than on whatever the data range divides into.
   * @param range: the value range to cover
   * @param target_lines: roughly how many lines are wanted
   * @return the step to use, never zero
   */
  static nice_step(range: number, target_lines: number): number {
    const rough = range / target_lines;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / mag;
    let nice: number;
    if (norm <= 1.5) nice = 1;
    else if (norm <= 3) nice = 2;
    else if (norm <= 7) nice = 5;
    else nice = 10;
    return nice * mag || 1;
  }

  /**
   * Values of the y ticks between two bounds, at most MAX_TICKS of them.
   *
   * Computed from an index rather than by adding the step again and again:
   * with a step below the precision of the values, `v += step` leaves `v`
   * unchanged and the loop never ends.
   *
   * @param low: lowest value of the axis
   * @param high: highest value of the axis
   * @param step: distance between two ticks
   * @return the tick values, ascending
   */
  static ticks(low: number, high: number, step: number): number[] {
    if (!(step > 0) || !Number.isFinite(low) || !Number.isFinite(high)) {
      return [];
    }
    const first = Math.ceil(low / step) * step;
    const out: number[] = [];
    for (let i = 0; i < MAX_TICKS; i++) {
      const v = first + i * step;
      if (v > high) {
        break;
      }
      out.push(v);
    }
    return out;
  }

  override firstUpdated(): void {
    this._attach_canvas();
    this.draw();
  }

  override updated(): void {
    this._toggle_empty();
    this._attach_canvas();
    this.draw();
  }

  /**
   * With `hide_empty`, hide the chart while there is nothing to draw.
   *
   * Done here, when the series change, and not in draw(): a hidden canvas
   * measures 0px, so draw() would never get to show it again.
   */
  private _toggle_empty(): void {
    if (!this.conf?.hide_empty) {
      return;
    }
    this.style.display = this.drawable_series().length === 0 ? "none" : "";
  }

  /**
   * Bind to the canvas currently in the shadow root, if it changed.
   *
   * Acquiring it once in `firstUpdated()` is not enough. An element carrying
   * a `disabled_if` renders nothing while the condition holds, so on a cold
   * start -- before the device has resolved the entity the condition reads --
   * the first render has no canvas at all. The cached node stayed null
   * afterwards and `draw()` had nowhere to paint: the chart only appeared
   * after a page reload, which runs `firstUpdated()` again at a point where
   * the canvas exists.
   *
   * Re-querying on every update also covers lit replacing the node rather
   * than patching it, which would leave the observer watching a detached
   * element.
   */
  private _attach_canvas(): void {
    const canvas =
      this.shadowRoot?.querySelector<HTMLCanvasElement>(
        ".history-chart-container canvas",
      ) ?? null;
    if (canvas === this._canvas) {
      return;
    }

    this._ro?.disconnect();
    this._ro = null;
    this._canvas = canvas;

    if (this._canvas && typeof ResizeObserver !== "undefined") {
      // A percentage-sized box changes with the card width, and the canvas
      // has to be re-measured and redrawn each time or the drawing is
      // stretched.
      this._ro = new ResizeObserver(() => this.draw());
      this._ro.observe(this._canvas);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ro?.disconnect();
    this._ro = null;
  }

  /**
   * Draw the whole chart: panel, grid, axes, then the curves.
   *
   * Sized from the live box rather than from a fixed viewBox, so the labels
   * keep their pixel size at any width — the reason this is a canvas and not
   * an SVG stretched by `preserveAspectRatio="none"`, which would squash the
   * text along with everything else.
   */
  draw(): void {
    const canvas = this._canvas;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    if (this.conf?.bg_color) {
      ctx.fillStyle = `rgba(${this.conf.bg_color})`;
      ctx.fillRect(0, 0, rect.width, rect.height);
    }

    const drawable = this.drawable_series();
    if (drawable.length === 0) {
      // Nothing read yet: leave the panel empty rather than drawing an axis
      // around a void, which reads as "no consumption today".
      return;
    }

    const scale = this.build_scale(drawable);
    const font_size = this.font_size(rect.width);
    ctx.font = `${font_size}px sans-serif`;

    // The left gutter is measured from the labels that will actually be
    // drawn, so it follows both the font size and the magnitude of the
    // values: "1200 mL" needs more room than "8".
    const chart_x = this.measure_gutter(ctx, scale, font_size);
    const chart_y = PADDING_TOP;
    const chart_w = rect.width - chart_x - PADDING_RIGHT;
    const chart_h = rect.height - PADDING_TOP - (font_size + 5);
    if (chart_w <= 0 || chart_h <= 0) {
      return;
    }

    const x_of = (t: number): number =>
      chart_x + ((t - scale.first) / scale.span) * chart_w;
    const y_of = (v: number): number =>
      chart_y + chart_h - ((v - scale.low) / scale.range) * chart_h;

    const zones = this.zone_ranges();
    if (zones) {
      this.draw_zones(ctx, chart_x, chart_w, scale, zones, y_of);
    }

    this.draw_grid(
      ctx,
      chart_x,
      chart_y,
      chart_w,
      chart_h,
      scale,
      y_of,
      font_size,
    );

    for (const series of drawable) {
      this.draw_series(ctx, series, chart_y, chart_h, x_of, y_of);
    }
  }

  /**
   * Draw the five level bands across the plot area.
   *
   * @param ctx: the context
   * @param chart_x: left edge of the plot area
   * @param chart_w: width of the plot area
   * @param scale: the vertical scale
   * @param zones: [acceptable low, desired low, desired high, acceptable high]
   * @param y_of: value to y coordinate
   */
  draw_zones(
    ctx: CanvasRenderingContext2D,
    chart_x: number,
    chart_w: number,
    scale: ChartScale,
    zones: number[],
    y_of: (v: number) => number,
  ): void {
    const edges = [scale.low, ...zones, scale.low + scale.range];
    const alpha = Number(this.conf?.zone_alpha ?? 0.3);
    ctx.save();
    ctx.globalAlpha = Number.isFinite(alpha) ? alpha : 0.3;
    ZONE_COLORS.forEach((color, idx) => {
      const top = y_of(edges[idx + 1]!);
      const bottom = y_of(edges[idx]!);
      ctx.fillStyle = color;
      ctx.fillRect(chart_x, top, chart_w, bottom - top);
    });
    ctx.restore();
  }

  /**
   * Number of days between two day marks of the x axis.
   *
   * Picked among round steps (1, 2, 3, 7, 14, 30, 60, 90 days) so that every
   * "dd/mm" label keeps about its own width of free space around it.
   *
   * @param days: span of the window, in days
   * @param width: width of the plot area, in pixels
   * @param font_size: size the labels are drawn at
   * @return the step, in days
   */
  static day_step(days: number, width: number, font_size: number): number {
    // "dd/mm" is five characters, plus one character of gap on each side
    const label_w = font_size * 0.6 * 7;
    const max_marks = Math.max(1, Math.floor(width / label_w));
    for (const step of [1, 2, 3, 7, 14, 30, 60, 90]) {
      if (days / step <= max_marks) {
        return step;
      }
    }
    return Math.ceil(days / max_marks);
  }

  /**
   * Label of a y tick, with as many decimals as the step needs.
   *
   * @param value: the tick value
   * @param step: the distance between two ticks
   * @return the label, without unit
   */
  static format_tick(value: number, step: number): string {
    if (step >= 1) {
      return String(Math.round(value));
    }
    const decimals = Math.min(3, Math.ceil(-Math.log10(step) - 1e-9));
    return value.toFixed(decimals);
  }

  /**
   * Width to reserve on the left for the y labels.
   *
   * Measured on the widest label rather than fixed, because both the font
   * size and the magnitude of the values move it: at 14px, "1200 mL" is more
   * than twice the 30px the schedule element reserves.
   *
   * @param ctx: the context, with its font already set
   * @param scale: the scale the labels are taken from
   * @param font_size: the size the labels are drawn at
   * @return the x coordinate the plot area starts at
   */
  measure_gutter(
    ctx: CanvasRenderingContext2D,
    scale: ChartScale,
    font_size: number,
  ): number {
    const unit = this.conf?.unit ?? "";
    const step = HistoryChart.nice_step(scale.range, 4);
    const high = scale.low + scale.range;
    let widest = 0;
    for (const v of HistoryChart.ticks(scale.low, high, step)) {
      const label = `${HistoryChart.format_tick(v, step)}${unit}`;
      // measureText is unavailable on a stub context; fall back to a rough
      // per-character estimate rather than collapsing the gutter to nothing.
      const width =
        typeof ctx.measureText === "function"
          ? ctx.measureText(label).width
          : label.length * font_size * 0.6;
      widest = Math.max(widest, width);
    }
    return widest + LABEL_GAP * 2;
  }

  /**
   * Draw the panel grid, the tick labels and the two axes.
   *
   * X labels are hours of the day read off the samples themselves, so a
   * six-hour window is labelled with its own six hours rather than with a
   * fixed 00h..24h ruler.
   */
  draw_grid(
    ctx: CanvasRenderingContext2D,
    chart_x: number,
    chart_y: number,
    chart_w: number,
    chart_h: number,
    scale: ChartScale,
    y_of: (v: number) => number,
    font_size: number,
  ): void {
    const lc = this.conf?.axis_color ?? "40,40,40";
    const small = chart_w < NARROW_WIDTH;
    const grid_color = `rgba(${lc},0.15)`;
    const text_color = `rgba(${lc},0.7)`;
    const axis_color = `rgba(${lc},0.5)`;
    const unit = this.conf?.unit ?? "";

    ctx.lineWidth = 0.5;

    // --- x axis: hour or day marks -----------------------------------------
    const hours = scale.span / 3600 / 1000;
    const hour_step = Math.max(1, Math.round(hours / (small ? 3 : 6)));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const mark = (stamp: number, label: string) => {
      const x = chart_x + ((stamp - scale.first) / scale.span) * chart_w;
      ctx.strokeStyle = grid_color;
      ctx.beginPath();
      ctx.moveTo(x, chart_y);
      ctx.lineTo(x, chart_y + chart_h);
      ctx.stroke();
      ctx.fillStyle = text_color;
      ctx.fillText(label, x, chart_y + chart_h + 2);
    };
    if (hours > DAY_MARKS_ABOVE_HOURS) {
      // On local midnights, stepping by calendar days: a day of the change
      // to daylight saving time does not last 24 hours. A long window (a
      // 90-day test history) cannot carry one label per day: the step is
      // widened until the "dd/mm" labels fit side by side.
      const day_step = HistoryChart.day_step(hours / 24, chart_w, font_size);
      const day = new Date(scale.first);
      day.setHours(24, 0, 0, 0);
      for (
        ;
        day.getTime() < scale.first + scale.span;
        day.setDate(day.getDate() + day_step)
      ) {
        const date = day.getDate().toString().padStart(2, "0");
        const month = (day.getMonth() + 1).toString().padStart(2, "0");
        mark(day.getTime(), `${date}/${month}`);
      }
    } else {
      // Walked forward from the left edge so a calendar day starts on 00h,
      // rather than backward from now, which would land on arbitrary hours.
      for (let ahead = 0; ahead < hours; ahead += hour_step) {
        const stamp = scale.first + ahead * 3600 * 1000;
        const label = new Date(stamp).getHours().toString().padStart(2, "0");
        mark(stamp, `${label}h`);
      }
    }

    // --- y axis: value marks ----------------------------------------------
    const high = scale.low + scale.range;
    const y_step = HistoryChart.nice_step(scale.range, small ? 2 : 4);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const v of HistoryChart.ticks(scale.low, high, y_step)) {
      const y = y_of(v);
      ctx.strokeStyle = grid_color;
      ctx.beginPath();
      ctx.moveTo(chart_x, y);
      ctx.lineTo(chart_x + chart_w, y);
      ctx.stroke();
      ctx.fillStyle = text_color;
      ctx.fillText(
        `${HistoryChart.format_tick(v, y_step)}${unit}`,
        chart_x - LABEL_GAP,
        y,
      );
    }

    ctx.strokeStyle = axis_color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(chart_x, chart_y);
    ctx.lineTo(chart_x, chart_y + chart_h);
    ctx.lineTo(chart_x + chart_w, chart_y + chart_h);
    ctx.stroke();
  }

  /**
   * Draw one curve, and its area when the series asked for one.
   */
  draw_series(
    ctx: CanvasRenderingContext2D,
    series: HistorySeries,
    chart_y: number,
    chart_h: number,
    x_of: (t: number) => number,
    y_of: (v: number) => number,
  ): void {
    const step = this.conf?.step !== false;
    const coords: Array<[number, number]> = [];
    let previous_y: number | null = null;

    for (const point of series.points) {
      const x = x_of(point.t);
      const y = y_of(point.v);
      // A counter jumps at each dose and holds its value in between, so the
      // honest drawing is a staircase: a diagonal would invent a slow rise
      // that never happened.
      if (step && previous_y !== null) {
        coords.push([x, previous_y]);
      }
      coords.push([x, y]);
      previous_y = y;
    }

    // Hold the last value up to the present. Without this the curve stops at
    // the last recorded change rather than at now, which on a counter that
    // fills twice a day reads as if the device had gone silent — and leaves a
    // lone sample with nothing to draw at all.
    // No emptiness guard: draw() only ever passes series that
    // drawable_series() kept, so there is at least one sample and previous_y
    // has been set.
    const edge = x_of(this.present());
    if (edge > coords[coords.length - 1]![0]) {
      coords.push([edge, previous_y as number]);
    }

    if (series.fill !== "none") {
      ctx.beginPath();
      ctx.moveTo(coords[0]![0], chart_y + chart_h);
      for (const [x, y] of coords) {
        ctx.lineTo(x, y);
      }
      ctx.lineTo(coords[coords.length - 1]![0], chart_y + chart_h);
      ctx.closePath();
      ctx.fillStyle = series.fill;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(coords[0]![0], coords[0]![1]);
    for (const [x, y] of coords) {
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = series.color;
    ctx.lineWidth = series.stroke_width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  /**
   * Render
   * @param _style: the style built from `elt_css`
   */
  protected override _render(_style: string = ""): TemplateResult {
    return html`
      <div class="history-chart-container" style="${_style}">
        ${this._render_toolbar()}
        <canvas></canvas>
      </div>
    `;
  }

  /** Period buttons and more-info button, when configured. */
  private _render_toolbar(): TemplateResult | typeof nothing {
    const periods: number[] = this.conf?.periods ?? [];
    if (!periods.length && !this.conf?.more_info) return nothing;
    return html`<div class="toolbar">
      ${periods.map(
        (hours) =>
          html`<button
            class="${hours === this.hours ? "active" : ""}"
            @click=${() => this.select_period(hours)}
          >
            ${i18n._(`history_period_${hours}`)}
          </button>`,
      )}
      ${
        this.conf?.more_info
          ? html`<button
              class="more_info"
              title="${i18n._("history_more_info")}"
              @click=${() => this.open_more_info()}
            >
              <ha-icon icon="mdi:information-outline"></ha-icon>
            </button>`
          : nothing
      }
    </div>`;
  }
}
