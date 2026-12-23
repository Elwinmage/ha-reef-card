/**
 * Visual editor of the water parameters card (`reef-parameters-card-editor`).
 *
 * The card is followed by chemistry, so the editor lists every chemistry of
 * the catalogue with a checkbox; ticking one binds it to a source, chosen
 * among the compatible entities (a reeftank chemistry sensor — the manual,
 * canonical source — a ReefDose head, or a probe matched by device_class or
 * unit). The view then shows only the ticked chemistries.
 *
 * The chemistries followed come first, in the order the card shows them,
 * and can be reordered: with Home Assistant's own `ha-sortable` (a drag
 * handle, as in the entities card editor) when the frontend has loaded it,
 * with up and down buttons otherwise.
 *
 * The look (bar or gauge), the number of columns, the water the usual bounds are taken for, the
 * minimum / average / maximum and the colours of the zones are set for the
 * whole card; the bounds and the colours of one chemistry on its own row,
 * where each colour stands between the bounds of its zone.
 *
 * An aquarium can be picked first: the chemistries it backs are then ticked
 * by themselves and only what differs from them is written to the
 * configuration (another source, other bounds, or an unticked chemistry as
 * `hide`), so a chemistry tested later turns up without touching the card.
 */

//----------------------------------------------------------------------------//
//   IMPORT
//----------------------------------------------------------------------------//
import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { mdiArrowDown, mdiArrowUp, mdiDrag } from "@mdi/js";

import i18n from "../translations/myi18n.js";
import {
  CHEMISTRIES,
  DISPLAY_STYLES,
  MAX_COLUMNS,
  config_columns,
  config_water,
  load_catalog,
  type DisplayStyle,
  type FollowedParameter,
  type ParameterOverride,
  type ParametersConfig,
  aquariums,
  auto_follow,
  compatible_entities,
  resolve_parameters,
  usual_ranges,
} from "./reef_parameters";
import { parse_ranges } from "../utils/levels";
import { WATERS, ZONE_HEX, ascending } from "../utils/parameter_zones";

//----------------------------------------------------------------------------//

export class ReefParametersCardEditor extends LitElement {
  static override styles = css`
    .editor {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 8px 4px;
    }
    .field {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .field span {
      min-width: 120px;
    }
    .field input {
      flex: 1;
    }
    .entry {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 3px 0;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .follow {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 150px;
    }
    .source {
      flex: 1;
      min-width: 0;
    }
    .bounds {
      display: flex;
      gap: 4px;
      margin-left: 24px;
    }
    .bounds input[type="number"] {
      width: 100%;
      min-width: 0;
    }
    .bounds.invalid input[type="number"] {
      outline: 1px solid var(--error-color, #db4437);
    }
    .bounds,
    .colors {
      align-items: center;
    }
    .colors {
      display: flex;
      flex: 1;
      gap: 6px;
    }
    input[type="color"] {
      flex: none;
      width: 20px;
      height: 20px;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
    }
    .reset {
      border: none;
      background: none;
      padding: 0 2px;
      cursor: pointer;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .handle {
      cursor: grab;
      color: var(--secondary-text-color);
      display: flex;
      align-items: center;
    }
    .move {
      display: flex;
      flex-direction: column;
    }
    .move button {
      border: none;
      background: none;
      padding: 0;
      cursor: pointer;
      color: var(--secondary-text-color);
      line-height: 0;
    }
    .move button:disabled {
      opacity: 0.3;
      cursor: default;
    }
    .move svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }
    .bounds.note {
      color: var(--secondary-text-color);
      font-size: 12px;
      font-style: italic;
    }
  `;

  static override get properties() {
    return { _config: { state: true } };
  }

  private _config: ParametersConfig = {};
  private _hass: any = null;

  setConfig(config: ParametersConfig): void {
    this._config = { ...(config ?? {}) };
  }

  set hass(hass: any) {
    const first = !this._hass;
    this._hass = hass;
    if (first && hass)
      void load_catalog(hass).then((changed) => {
        if (changed) this.requestUpdate();
      });
    this.requestUpdate();
  }

  get hass(): any {
    return this._hass;
  }

  /** The chemistries followed, by chemistry: what the card itself shows. */
  private _followed(): Map<string, FollowedParameter> {
    const map = new Map<string, FollowedParameter>();
    for (const followed of resolve_parameters(this._hass, this._config))
      map.set(followed.chemistry, followed);
    return map;
  }

  /** Save the config and tell Lovelace it changed. */
  private _commit(config: ParametersConfig): void {
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
    this.requestUpdate();
  }

  /**
   * Save the followed chemistries.
   *
   * Under an aquarium, only what differs from what the aquarium already
   * gives is written: an entry that was changed or added, and a `hide` for
   * one that was unticked. Without an aquarium the whole list is written, as
   * it always was.
   */
  private _commit_followed(followed: Map<string, FollowedParameter>): void {
    const aquarium = this._config.aquarium;
    if (!aquarium) {
      const config = { ...this._config, parameters: [...followed.values()] };
      this._prune_order(config, followed);
      this._commit(config);
      return;
    }
    const base = new Map(
      auto_follow(this._hass, aquarium).map((p) => [p.chemistry, p]),
    );
    const overrides: Array<FollowedParameter | ParameterOverride> = [];
    for (const [chemistry, entry] of followed) {
      const from_aquarium = base.get(chemistry);
      const same =
        from_aquarium !== undefined &&
        from_aquarium.source === entry.source &&
        entry.name === undefined &&
        entry.ranges === undefined &&
        entry.colors === undefined;
      if (!same) overrides.push(entry);
    }
    for (const chemistry of base.keys())
      if (!followed.has(chemistry)) overrides.push({ chemistry, hide: true });
    const config = { ...this._config };
    if (overrides.length) config.parameters = overrides;
    else delete config.parameters;
    this._prune_order(config, followed);
    this._commit(config);
  }

  /** Keep in `order` only the chemistries still followed; drop it if empty. */
  private _prune_order(
    config: ParametersConfig,
    followed: Map<string, FollowedParameter>,
  ): void {
    if (!Array.isArray(config.order)) return;
    const order = config.order.filter((c) => followed.has(c));
    if (order.length) config.order = order;
    else delete config.order;
  }

  /**
   * Move a followed chemistry from one place of the list to another.
   *
   * Under an aquarium the order is written as `order`, the overrides only
   * carrying what differs from the tank; without one, the `parameters` list
   * itself is reordered, as it already is the order of the card.
   */
  private _move(from: number, to: number): void {
    const followed = [...this._followed().values()];
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= followed.length ||
      to >= followed.length
    )
      return;
    const [moved] = followed.splice(from, 1);
    followed.splice(to, 0, moved as FollowedParameter);
    if (!this._config.aquarium) {
      const config = { ...this._config, parameters: followed };
      delete config.order;
      this._commit(config);
      return;
    }
    this._commit({
      ...this._config,
      order: followed.map((p) => p.chemistry),
    });
  }

  /**
   * Follow another aquarium, or none.
   *
   * The overrides are dropped on the way: they name the chemistries of the
   * aquarium being left, and a source from another tank is exactly what the
   * picker is there to avoid.
   */
  private _set_aquarium(aquarium: string): void {
    const config = { ...this._config };
    delete config.parameters;
    delete config.order;
    if (aquarium) config.aquarium = aquarium;
    else delete config.aquarium;
    this._commit(config);
  }

  private _set_meta(key: "title" | "days", value: string): void {
    const config = { ...this._config };
    if (key === "days") {
      const n = Number(value);
      if (value === "" || !Number.isFinite(n)) delete config.days;
      else config.days = n;
    } else if (value === "") {
      delete config.title;
    } else {
      config.title = value;
    }
    this._commit(config);
  }

  private _toggle(chemistry: string, on: boolean): void {
    const followed = this._followed();
    if (!on) {
      followed.delete(chemistry);
    } else if (!followed.has(chemistry)) {
      const options = compatible_entities(this._hass, chemistry);
      followed.set(chemistry, { chemistry, source: options[0] ?? "" });
    }
    this._commit_followed(followed);
  }

  private _source(chemistry: string, source: string): void {
    const followed = this._followed();
    const current = followed.get(chemistry);
    if (!current) return;
    followed.set(chemistry, { ...current, source });
    this._commit_followed(followed);
  }

  /** Set one of a chemistry's four bounds (acceptable/desired low & high). */
  private _bound(chemistry: string, index: number, value: string): void {
    const followed = this._followed();
    const current = followed.get(chemistry);
    if (!current) return;
    const base = current.ranges ?? this._usual(current) ?? [0, 0, 0, 0];
    const ranges = [...base];
    const n = Number(value);
    if (Number.isFinite(n)) ranges[index] = n;
    followed.set(chemistry, { ...current, ranges });
    this._commit_followed(followed);
  }

  /** The usual bounds of a chemistry, for the water of the card. */
  private _usual(followed: FollowedParameter): number[] | null {
    return usual_ranges(
      this._hass,
      followed.chemistry,
      followed.source,
      config_water(this._hass, this._config),
    );
  }

  /** Set one of the five zone colours of a chemistry. */
  private _color(chemistry: string, index: number, color: string): void {
    const followed = this._followed();
    const current = followed.get(chemistry);
    if (!current) return;
    const colors = ReefParametersCardEditor.with_color(
      current.colors,
      index,
      color,
    );
    followed.set(chemistry, { ...current, colors });
    this._commit_followed(followed);
  }

  /** Back to the usual bounds and to the colours of the card. */
  private _reset(chemistry: string): void {
    const followed = this._followed();
    const current = followed.get(chemistry);
    if (!current) return;
    const { ranges: _ranges, colors: _colors, ...rest } = current;
    followed.set(chemistry, rest);
    this._commit_followed(followed);
  }

  /** A list of five colours with one changed, the others left as they are. */
  static with_color(
    colors: Array<string | null> | undefined,
    index: number,
    color: string,
  ): Array<string | null> {
    return ZONE_HEX.map((_, i) =>
      i === index ? color : (colors?.[i] ?? null),
    );
  }

  /** Set an option of the whole card; its default value is not written. */
  private _set_option(
    key: "display_style" | "columns" | "water" | "stats" | "colors",
    value: unknown,
  ): void {
    const config: ParametersConfig = { ...this._config };
    if (value === undefined) delete config[key];
    else Object.assign(config, { [key]: value });
    this._commit(config);
  }

  private _name(chemistry: string): string {
    const key = "parameter_" + chemistry;
    const label = i18n._(key);
    return label && label !== key && !label.includes(key)
      ? label
      : chemistry.toUpperCase();
  }

  private _label(entity_id: string): string {
    return String(
      this._hass?.states?.[entity_id]?.attributes?.friendly_name ?? entity_id,
    );
  }

  /**
   * The source picker of a followed chemistry.
   *
   * Home Assistant's own `ha-entity-picker` is used so any sensor can be
   * bound (a probe the card does not recognise, such as a ReefControl pH),
   * the compatible ones only seeding the default. When the frontend does not
   * provide it, a plain select over the sensors is rendered instead, the
   * compatible ones first.
   */
  private _picker(chemistry: string, source: string) {
    if (customElements.get("ha-entity-picker")) {
      return html`<ha-entity-picker
        class="source"
        .hass=${this._hass}
        .value=${source}
        .includeDomains=${["sensor"]}
        allow-custom-entity
        @value-changed=${(e: CustomEvent) =>
          this._source(chemistry, (e.detail?.value ?? "").trim())}
      ></ha-entity-picker>`;
    }
    const compatible = compatible_entities(this._hass, chemistry);
    const sensors = Object.keys(this._hass?.states ?? {}).filter((id) =>
      id.startsWith("sensor."),
    );
    const ids = [
      ...new Set([...compatible, ...sensors, ...(source ? [source] : [])]),
    ];
    return html`<select
      class="source"
      @change=${(e: Event) =>
        this._source(chemistry, (e.target as HTMLSelectElement).value)}
    >
      ${
        ids.length === 0
          ? html`<option value="">${i18n._("parameters_editor_none")}</option>`
          : nothing
      }
      ${ids.map(
        (o) =>
          html`<option value=${o} ?selected=${o === source}>
            ${this._label(o)}
          </option>`,
      )}
    </select>`;
  }

  /** The swatch of a zone; it only takes plain #rrggbb colours. */
  private _swatch(
    index: number,
    colors: Array<Array<string | null> | undefined>,
    set: (color: string) => void,
  ) {
    const color = colors
      .map((list) => list?.[index])
      .find((c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c));
    return html`<input
      type="color"
      .value=${color ?? (ZONE_HEX[index] as string)}
      @change=${(e: Event) => set((e.target as HTMLInputElement).value)}
    />`;
  }

  /**
   * The four editable bounds of a chemistry between the colours of the zones
   * they part, or a note when the integration provides the bounds (a
   * ReefControl probe exposes its own `ranges`, which win).
   */
  private _bounds(chemistry: string, followed: Map<string, FollowedParameter>) {
    const current = followed.get(chemistry);
    if (!current) return nothing;
    const swatch = (index: number) =>
      this._swatch(index, [current.colors, this._config.colors], (color) =>
        this._color(chemistry, index, color),
      );
    const reset =
      current.ranges || current.colors
        ? html`<button
            class="reset"
            title=${i18n._("parameters_editor_reset")}
            @click=${() => this._reset(chemistry)}
          >
            ↺
          </button>`
        : nothing;
    if (
      Array.isArray(this._hass?.states?.[current.source]?.attributes?.ranges)
    ) {
      return html`<div class="bounds note">
          ${i18n._("parameters_editor_bounds_auto")}
        </div>
        <div class="bounds">${ZONE_HEX.map((_, i) => swatch(i))}${reset}</div>`;
    }
    const ranges = current.ranges ?? this._usual(current) ?? [];
    const invalid = parse_ranges(ranges) !== null && !ascending(ranges);
    return html`<div class="bounds ${invalid ? "invalid" : ""}">
        ${[0, 1, 2, 3].map(
          (i) =>
            html`${swatch(i)}<input
                type="number"
                step="any"
                .value=${ranges[i] !== undefined ? String(ranges[i]) : ""}
                @input=${(e: Event) =>
                  this._bound(
                    chemistry,
                    i,
                    (e.target as HTMLInputElement).value,
                  )}
              />`,
        )}${swatch(4)}${reset}
      </div>
      ${
        invalid
          ? html`<div class="bounds note">
              ${i18n._("parameters_editor_bounds_order")}
            </div>`
          : nothing
      }`;
  }

  /** The look, the water, the statistics and the colours of the card. */
  private _options() {
    const style = this._config.display_style ?? "bar";
    const columns = config_columns(this._config);
    const water = this._config.water ?? "";
    const styles: Record<DisplayStyle, string> = {
      bar: i18n._("parameters_editor_style_bar"),
      gauge: i18n._("parameters_editor_style_gauge"),
    };
    const waters: Record<string, string> = {
      "": i18n._("water_auto"),
      marine: i18n._("water_marine"),
      freshwater: i18n._("water_freshwater"),
    };
    return html`<label class="field">
        <span>${i18n._("parameters_editor_style")}</span>
        <select
          id="display_style"
          @change=${(e: Event) => {
            const value = (e.target as HTMLSelectElement).value;
            this._set_option(
              "display_style",
              value === "bar" ? undefined : value,
            );
          }}
        >
          ${DISPLAY_STYLES.map(
            (s) =>
              html`<option value=${s} ?selected=${s === style}>
                ${styles[s]}
              </option>`,
          )}
        </select>
      </label>
      <label class="field">
        <span>${i18n._("parameters_editor_columns")}</span>
        <select
          id="columns"
          @change=${(e: Event) =>
            this._set_option(
              "columns",
              Number((e.target as HTMLSelectElement).value) || undefined,
            )}
        >
          <option value="" ?selected=${columns === null}>
            ${i18n._("water_auto")}
          </option>
          ${Array.from({ length: MAX_COLUMNS }, (_, i) => i + 1).map(
            (n) =>
              html`<option value=${n} ?selected=${n === columns}>${n}</option>`,
          )}
        </select>
      </label>
      <label class="field">
        <span>${i18n._("water_bands")}</span>
        <select
          id="water"
          @change=${(e: Event) =>
            this._set_option(
              "water",
              (e.target as HTMLSelectElement).value || undefined,
            )}
        >
          ${["", ...WATERS].map(
            (w) =>
              html`<option value=${w} ?selected=${w === water}>
                ${waters[w]}
              </option>`,
          )}
        </select>
      </label>
      <label class="field">
        <span>${i18n._("parameters_editor_stats")}</span>
        <input
          id="stats"
          type="checkbox"
          style="flex:none"
          .checked=${this._config.stats !== false}
          @change=${(e: Event) =>
            this._set_option(
              "stats",
              (e.target as HTMLInputElement).checked ? undefined : false,
            )}
        />
      </label>
      <div class="field">
        <span>${i18n._("parameters_editor_colors")}</span>
        <div class="colors">
          ${ZONE_HEX.map((_, i) =>
            this._swatch(i, [this._config.colors], (color) =>
              this._set_option(
                "colors",
                ReefParametersCardEditor.with_color(
                  this._config.colors,
                  i,
                  color,
                ),
              ),
            ),
          )}
          ${
            this._config.colors
              ? html`<button
                  class="reset"
                  title=${i18n._("parameters_editor_reset")}
                  @click=${() => this._set_option("colors", undefined)}
                >
                  ↺
                </button>`
              : nothing
          }
        </div>
      </div>`;
  }

  /** The aquarium picker, shown only when reeftank backs one. */
  private _aquarium_field() {
    const known = aquariums(this._hass);
    if (!known.length) return nothing;
    const current = this._config.aquarium ?? "";
    return html`<label class="field">
      <span>${i18n._("parameters_editor_aquarium")}</span>
      <select
        id="aquarium"
        @change=${(e: Event) =>
          this._set_aquarium((e.target as HTMLSelectElement).value)}
      >
        <option value="" ?selected=${current === ""}>
          ${i18n._("parameters_editor_every_aquarium")}
        </option>
        ${known.map(
          (a) =>
            html`<option value=${a.id} ?selected=${a.id === current}>
              ${a.name}
            </option>`,
        )}
      </select>
    </label>`;
  }

  /**
   * What moves a followed chemistry: the drag handle of `ha-sortable`, or
   * up and down buttons when the frontend has not loaded it.
   */
  private _mover(index: number, count: number, sortable: boolean) {
    if (sortable)
      return html`<div class="handle">
        <ha-svg-icon .path=${mdiDrag}></ha-svg-icon>
      </div>`;
    const arrow = (path: string) =>
      html`<svg viewBox="0 0 24 24"><path d=${path}></path></svg>`;
    return html`<div class="move">
      <button
        class="up"
        title=${i18n._("parameters_editor_move_up")}
        ?disabled=${index === 0}
        @click=${() => this._move(index, index - 1)}
      >
        ${arrow(mdiArrowUp)}
      </button>
      <button
        class="down"
        title=${i18n._("parameters_editor_move_down")}
        ?disabled=${index === count - 1}
        @click=${() => this._move(index, index + 1)}
      >
        ${arrow(mdiArrowDown)}
      </button>
    </div>`;
  }

  private _row(
    chemistry: string,
    followed: Map<string, FollowedParameter>,
    mover: unknown = nothing,
  ) {
    const on = followed.has(chemistry);
    const source = followed.get(chemistry)?.source ?? "";
    return html`<div class="entry">
      <div class="row">
        ${mover}
        <label class="follow">
          <input
            type="checkbox"
            .checked=${on}
            @change=${(e: Event) =>
              this._toggle(chemistry, (e.target as HTMLInputElement).checked)}
          />
          ${this._name(chemistry)}
        </label>
        ${on ? this._picker(chemistry, source) : nothing}
      </div>
      ${on ? this._bounds(chemistry, followed) : nothing}
    </div>`;
  }

  override render() {
    const followed = this._followed();
    return html`<div class="editor">
      ${this._aquarium_field()}
      <label class="field">
        <span>${i18n._("parameters_title")}</span>
        <input
          type="text"
          .value=${this._config.title ?? ""}
          @input=${(e: Event) =>
            this._set_meta("title", (e.target as HTMLInputElement).value)}
        />
      </label>
      <label class="field">
        <span>days</span>
        <input
          type="number"
          .value=${this._config.days !== undefined ? String(this._config.days) : ""}
          @input=${(e: Event) =>
            this._set_meta("days", (e.target as HTMLInputElement).value)}
        />
      </label>
      ${this._options()} ${this._followed_rows(followed)}
      ${Object.keys(CHEMISTRIES)
        .filter((chemistry) => !followed.has(chemistry))
        .map((chemistry) => this._row(chemistry, followed))}
    </div>`;
  }

  /** The followed chemistries, in the card's order, reorderable. */
  private _followed_rows(followed: Map<string, FollowedParameter>) {
    const order = [...followed.keys()];
    const sortable = customElements.get("ha-sortable") !== undefined;
    const rows = html`<div class="followed">
      ${repeat(
        order,
        (chemistry) => chemistry,
        (chemistry, index) =>
          this._row(
            chemistry,
            followed,
            this._mover(index, order.length, sortable),
          ),
      )}
    </div>`;
    if (!sortable) return rows;
    return html`<ha-sortable
      handle-selector=".handle"
      @item-moved=${(e: CustomEvent) =>
        this._move(Number(e.detail?.oldIndex), Number(e.detail?.newIndex))}
    >
      ${rows}
    </ha-sortable>`;
  }
}

if (!customElements.get("reef-parameters-card-editor"))
  customElements.define(
    "reef-parameters-card-editor",
    ReefParametersCardEditor,
  );
