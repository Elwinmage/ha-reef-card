import { html, nothing, TemplateResult } from "lit";
import { RSDevice } from "../../device";
import { config } from "./rspower6.mapping";
import { config2 } from "./rspower8.mapping";
import { dialogs_device } from "../../device.dialogs";
import { dialogs_rspower } from "./rspower.dialogs";

import style_common from "../../../utils/common.styles";
import i18n from "../../../translations/myi18n";
import {
  cached_equipment,
  drop_maintenance,
  equipment_groups,
  equipment_visual,
  keep_maintenance,
  list_kept,
  load_equipment,
} from "../../../utils/equipment_catalog";
import type {
  EquipmentView,
  EquipmentVisual,
  KeptEquipment,
} from "../../../utils/equipment_catalog";
import { merge } from "../../../utils/merge";
import {
  ambiguous_model_of,
  domain_of,
  list_linkable_devices,
  OTHER_DEVICE_VALUE,
  resolve_device_model,
  rgbToHex,
  hexToRgb,
} from "../../../utils/common";
import {
  CHIHIROS_DOSER2_MODEL,
  CHIHIROS_DOSER4_MODEL,
  VSON_FEEDER_MODEL,
} from "../../../utils/constants";

import {
  HUB_LEVELS,
  level_color,
  entity_ranges,
  level_from_ranges,
} from "../../../utils/levels";
import type { ProbeLevel } from "../../../utils/levels";

import type { SocketEntity } from "../../../types/index";

/**
 * Socket switch icons, keyed by hardware model or by pump role.
 *
 * Values are the icon name without its state suffix; `-on` and `-off` are
 * appended. The set is part of the name, so a model can be pointed at any
 * of them — the integration's own drawings, plain Material icons, or a set
 * shipped by another integration.
 *
 * Adding a model is one line, once both variants exist: a name missing one
 * of them shows a blank icon, which reads worse than the plug it replaced.
 *
 * Models absent here keep the generic plug icon.
 */
const SUB_DEVICE_ICONS: Record<string, string> = {
  "RSATO+": "redsea:ato",
  RSCONTROLLITE: "redsea:control",
  RSCONTROLPRO: "redsea:control",
  RSDOSE2: "redsea:rsdose2",
  RSDOSE4: "redsea:rsdose4",
  RSMAT: "redsea:rsmat",
  RSWAVE25: "redsea:gyre",
  RSWAVE45: "redsea:gyre",
  return: "redsea:pump",
  skimmer: "redsea:skimmer",
  // Aqua Medic, keyed by the model once resolved from the pump role
  "DC Runner": "redsea:pump",
  "DC Skimmer": "redsea:skimmer",
  SmartDrift: "redsea:gyre",
  // Third party dosing pumps borrow the ReefDose drawings, by head count
  "Reefdoser EVO 1": "redsea:rsdose2",
  "Reefdoser EVO 3": "redsea:rsdose4",
  "Reefdoser EVO 5": "redsea:rsdose4",
  [CHIHIROS_DOSER2_MODEL]: "redsea:rsdose2",
  [CHIHIROS_DOSER4_MODEL]: "redsea:rsdose4",
  // A Seneye is a monitor, as the ReefControl is
  "Seneye Reef": "redsea:control",
  "Seneye Home": "redsea:control",
  "Seneye Pond": "redsea:control",
};

/** Plug icons shown for anything with no drawing of its own. */
const DEFAULT_SOCKET_ICONS = {
  on: "mdi:power-plug",
  off: "mdi:power-plug-off",
};

/**
 * Icon of a socket feeding an appliance Home Assistant does not know about
 * (heater, lamp, fan...). The socket's colour already tells on from off, so
 * one drawing serves both states.
 */
const OTHER_DEVICE_ICON = "mdi:dots-horizontal-circle-outline";

/**
 * Socket thumbnails, keyed by hardware model.
 *
 * Each URL is written out in full rather than built from the model name: the
 * bundler only rewrites `new URL()` when its path is a literal, so a computed
 * one silently resolves to the wrong place.
 *
 * ReefRun channels are keyed by the role their pump reports rather than by a
 * model: both pumps carry the controller's, so only their job tells a return
 * pump from a skimmer. First and second generation lights share a picture.
 *
 * Aqua Medic's "DC Runner" is keyed by its resolved model: the same model
 * covers the return pump and the skimmer, told apart by the device's
 * `pump_role` select (see KNOWN_DEVICE_DOMAINS model_overrides). A role not
 * declared yet ("unknown") keeps the raw model, hence the return pump image.
 *
 * Models absent from this table simply get no thumbnail.
 */
const SUB_DEVICE_IMAGES: Record<string, URL> = {
  "DC Runner": new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-dcrunner.png",
    import.meta.url,
  ),
  "DC Skimmer": new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-dcskimmer.png",
    import.meta.url,
  ),
  SmartDrift: new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-ecodrift.png",
    import.meta.url,
  ),
  "Reefdoser EVO 1": new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-evodoser1.png",
    import.meta.url,
  ),
  "Reefdoser EVO 3": new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-evodoser3.png",
    import.meta.url,
  ),
  "Reefdoser EVO 5": new URL(
    "../../../img/redsea/RSPOWER/subdevices/am-evodoser5.png",
    import.meta.url,
  ),
  // Chihiros pumps are keyed by the model resolved from their head count
  // (reeftank); a pump reeftank does not drive keeps its raw model and gets
  // no picture.
  [CHIHIROS_DOSER2_MODEL]: new URL(
    "../../../img/redsea/RSPOWER/subdevices/chihiros-doser2.png",
    import.meta.url,
  ),
  [CHIHIROS_DOSER4_MODEL]: new URL(
    "../../../img/redsea/RSPOWER/subdevices/chihiros-doser4.png",
    import.meta.url,
  ),
  // The three Seneye models look the same
  "Seneye Reef": new URL(
    "../../../img/redsea/RSPOWER/subdevices/seneye.png",
    import.meta.url,
  ),
  "Seneye Home": new URL(
    "../../../img/redsea/RSPOWER/subdevices/seneye.png",
    import.meta.url,
  ),
  "Seneye Pond": new URL(
    "../../../img/redsea/RSPOWER/subdevices/seneye.png",
    import.meta.url,
  ),
  // VSON fish feeder: ESPHome firmware (resolved from its project name) and
  // ha-vson-component cloud models
  [VSON_FEEDER_MODEL]: new URL(
    "../../../img/redsea/RSPOWER/subdevices/vson-feeder.png",
    import.meta.url,
  ),
  WP8621: new URL(
    "../../../img/redsea/RSPOWER/subdevices/vson-feeder.png",
    import.meta.url,
  ),
  WP8621A: new URL(
    "../../../img/redsea/RSPOWER/subdevices/vson-feeder.png",
    import.meta.url,
  ),
  WP8615: new URL("../../../img/vson/WP8615/wp8615.webp", import.meta.url),
  "RSATO+": new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsato.png",
    import.meta.url,
  ),
  RSCONTROLLITE: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rscontrollite.png",
    import.meta.url,
  ),
  RSCONTROLPRO: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rscontrolpro.png",
    import.meta.url,
  ),
  RSDOSE2: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsdose2.png",
    import.meta.url,
  ),
  RSDOSE4: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsdose4.png",
    import.meta.url,
  ),
  RSMAT: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsmat.png",
    import.meta.url,
  ),
  RSPOWER6: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rspower6.png",
    import.meta.url,
  ),
  RSPOWER8: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rspower8.png",
    import.meta.url,
  ),
  RSWAVE25: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rswave25.png",
    import.meta.url,
  ),
  RSWAVE45: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rswave45.png",
    import.meta.url,
  ),
  RSLED50: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG1.png",
    import.meta.url,
  ),
  RSLED90: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG1.png",
    import.meta.url,
  ),
  RSLED160: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG1.png",
    import.meta.url,
  ),
  RSLED60: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG2.png",
    import.meta.url,
  ),
  RSLED115: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG2.png",
    import.meta.url,
  ),
  RSLED170: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsledG2.png",
    import.meta.url,
  ),
  return: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsreturn.png",
    import.meta.url,
  ),
  skimmer: new URL(
    "../../../img/redsea/RSPOWER/subdevices/rsskimmer.png",
    import.meta.url,
  ),
};

/**
 * Base class for ReefControl Power smart centers (RSPOWER6, RSPOWER8).
 *
 * Follows the same architecture as RSDose with heads:
 * - `sockets_nb` from the mapping sets the socket count (6 or 8)
 * - `_sockets[]` holds per-socket entities, indexed 1..sockets_nb
 * - Each socket is rendered by a `PowerSocket` LitElement child
 *
 * Unlike RSDose heads, sockets are NOT separate HA sub-devices: all
 * per-socket entities live on the main device and are distinguished by
 * their entity key pattern `socket_{idx}_{field}`.
 */
export class RSPower extends RSDevice {
  static styles = [style_common];

  _sockets: SocketEntity[] = [];

  constructor() {
    super();
    this.initial_config = config;
    this.load_dialogs([dialogs_device, dialogs_rspower]);
  }

  // ── ReefControl link ──────────────────────────────────────────────────

  /**
   * Whether a ReefControl hub is paired with this power strip.
   *
   * Pairing survives the hub going offline, so this is read from the paired
   * flag rather than from reachability: an unplugged hub must still show its
   * link picture, blinking, instead of silently disappearing from the card.
   * @return true when a hub is paired
   */
  has_control_link(): boolean {
    return this.get_entity("control_paired")?.state === "on";
  }

  /**
   * Whether the paired hub is currently unreachable.
   * @return true when a hub is paired but its link is down
   */
  control_link_alert(): boolean {
    return (
      this.has_control_link() &&
      this.get_entity("control_link_up")?.state !== "on"
    );
  }

  /**
   * Hardware id of the paired hub, as the strip reports it.
   * @return the hub's hwid, or null when nothing is paired
   */
  linked_control_hwid(): string | null {
    const hwid = this.get_entity("connected_control")?.state;
    if (!hwid || hwid === "unknown" || hwid === "unavailable") return null;
    return hwid;
  }

  /**
   * Find the Home Assistant device entry of the paired hub.
   *
   * The strip reports its peer by hardware id, and the integration stores
   * that same id as the device's `model_id` (and as the second half of its
   * `redsea` identifier). Matching on it keeps the link tied to the hardware:
   * a device renamed in Home Assistant, or a fixture renamed in the
   * simulator, still resolves to the same entry.
   * @return the hub's device registry entry, or null when it is not found
   */
  linked_control_device(): any | null {
    const hwid = this.linked_control_hwid();
    if (!hwid || !this._hass?.devices) return null;

    for (const id in this._hass.devices) {
      const dev: any = this._hass.devices[id];
      if (!dev) continue;
      if (dev.model_id === hwid) return dev;

      // Older entries may predate model_id; the identifier carries the
      // same id, so fall back to it rather than giving up on the link.
      const ident = dev.identifiers?.[0];
      if (Array.isArray(ident) && ident[0] === "redsea" && ident[1] === hwid) {
        return dev;
      }
    }
    return null;
  }

  /**
   * Friendly name of the paired hub, as shown in Home Assistant.
   *
   * A name set by the user wins over the one the integration created, which
   * is what "friendly name" means in Home Assistant.
   * @return the hub's name, or an empty string when it cannot be resolved
   */
  linked_control_name(): string {
    const dev = this.linked_control_device();
    return dev?.name_by_user || dev?.name || "";
  }

  // ── Temeprature link ──────────────────────────────────────────────────

  /**
   * Whether a temperature probe is connected with this power strip.
   * @return true when a temperature is configured
   */
  has_temperature_link(): boolean {
    return this.get_entity("remove_temperature")?.state !== "unavailable";
  }

  /**
   * Whether the localt temperature is currently unreachable.
   * @return true when a temperature is paired but its link is down
   */
  temperature_link_alert(): boolean {
    return (
      this.get_entity("status_temperature")?.state === "disconnected" ||
      this.get_entity("power_temperature")?.state === "unknown"
    );
  }

  /**
   * Colour of the local temperature for its level: the power center's own
   * verdict when it gives one, else computed from its bounds — the same
   * colours as the ReefControl probes.
   * @return a CSS colour
   */
  temperature_color(): string {
    const st = this.get_entity("power_temperature");
    const value = parseFloat(st?.state);
    let level: ProbeLevel = "error";
    if (Number.isFinite(value)) {
      level =
        HUB_LEVELS[st.attributes?.level] ??
        level_from_ranges(value, entity_ranges(st));
    }
    return level_color(level);
  }

  // ── Entity population ─────────────────────────────────────────────────

  _populate_entities(): void {
    this._populate_entities_with_sockets();
  }

  /**
   * Populate global and per-socket entities.
   *
   * Per-socket entities are identified by matching the HA entity_id against
   * the pattern `socket_{idx}_{field}` (idx is 0-based in HA, stored
   * 1-based in `_sockets[]` to match the user-facing numbering).
   *
   * Each socket slot stores entities keyed by field suffix:
   *   _sockets[1].entities.name     → sensor.xxx_socket_0_name
   *   _sockets[1].entities.state    → sensor.xxx_socket_0_state
   *   _sockets[1].entities.mode     → sensor.xxx_socket_0_mode
   *   _sockets[1].entities.on_off   → switch.xxx_socket_0_on_off
   *   etc.
   */
  _populate_entities_with_sockets(): void {
    this.update_config();

    // Seed socket slots once (index 0 is unused, 1..sockets_nb are real)
    if (this._sockets.length === 0) {
      for (let i = 0; i <= this.config.sockets_nb; i++) {
        this._sockets.push({ entities: {} });
      }
    }
    if (!this._hass) return;

    for (const entity_id in this._hass.entities) {
      const entity = this._hass.entities[entity_id];
      if (!this.device) continue;

      // Check this entity belongs to one of our device entries
      let is_ours = false;
      for (const d of this.device.elements) {
        if (entity.device_id === d.id) {
          is_ours = true;
          break;
        }
      }
      if (!is_ours) continue;

      if (entity.translation_key?.startsWith("socket_")) {
        // Per-socket entity — extract 0-based index from translation_key
        // (format: "socket_{idx}_{field}", set by the integration).
        // Then store under the base key (without index) so mappings
        // can reference "socket_mode", "socket_prev_mode" etc.
        const idxMatch = entity.translation_key.match(/^socket_(\d+)_(.+)$/);
        if (idxMatch) {
          // Integration uses 0-based indices, card slots are 1-based
          // (index 0 is unused padding).
          const slot = parseInt(idxMatch[1]) + 1;
          const baseKey = "socket_" + idxMatch[2];
          if (slot < this._sockets.length) {
            this._sockets[slot].entities[baseKey] = entity;
            // Also store with domain prefix (e.g. "select.socket_mode")
            // so dialogs can reference the right entity type.
            const domain = entity_id.split(".")[0];
            this._sockets[slot].entities[domain + "." + baseKey] = entity;
          }
        }
      } else {
        // Global entity (device_state, maintenance, wifi_quality, mode, …)
        this.entities[entity.translation_key] = entity;
      }
    }
  }

  // ── Hass propagation ──────────────────────────────────────────────────

  set hass(obj: any) {
    this._setting_hass(obj);

    // Propagate hass to each socket's LitElement child
    for (const socket of this._sockets) {
      if (socket?.power_socket) {
        socket.power_socket.hass = obj;
      }
    }
  }

  // ── Socket rendering ──────────────────────────────────────────────────

  _render_socket(socket_id: number): TemplateResult {
    const socket_conf = merge(
      this.config.sockets.common,
      this.config.sockets["socket_" + socket_id],
    );

    if ("power_socket" in this._sockets[socket_id]) {
      // Reuse existing LitElement
      const ps = this._sockets[socket_id].power_socket;
      (ps as any).device_on = this.is_on();
      ps.update_state(this.is_on());
      ps.hass = this._hass;
    } else {
      // Create a new PowerSocket LitElement
      const ps = RSDevice.create_device(
        "redsea-power-socket",
        this._hass,
        socket_conf,
        this as any,
      );
      if (ps) {
        (ps as any).socket_id = socket_id;
        ps.entities = {
          ...this._sockets[socket_id].entities,
          ...this.entities,
        };
        ps.config = socket_conf;
        (ps as any).device_on = this.is_on();
        (ps as any).update_state(this.is_on());
        this._sockets[socket_id].power_socket = ps;
      }
    }

    return html`
      <div
        class="socket"
        id="socket_${socket_id}"
        style="${this.get_style(socket_conf)}"
      >
        ${this._sockets[socket_id].power_socket}
      </div>
    `;
  }

  // ── Main render ───────────────────────────────────────────────────────

  override _render(style?: any, substyle?: any): TemplateResult {
    return html` <div class="device_bg">
      ${style}
      <img
        class="device_img"
        id="rspower_img"
        alt=""
        src="${this.config.background_img}"
        style="${substyle}"
      />
      <div>${this._render_elements(this.is_on())}</div>
      <div class="sockets">
        ${Array.from({ length: this.config.sockets_nb }, (_, i) => i + 1).map(
          (id) => this._render_socket(id),
        )}
      </div>
    </div>`;
  }

  // ── Editor ────────────────────────────────────────────────────────────

  override renderEditor(): TemplateResult {
    if (this.is_disabled()) {
      return html``;
    }
    this._populate_entities_with_sockets();
    this.update_config();
    return html` <form>
      ${this._editor_common()}
      <div>${this.is_config_checked("compact_probes")}</div>
      ${this._editor_socket_colors()}${this._editor_socket_links()}
    </form>`;
  }

  // ── Socket colours ────────────────────────────────────────────────────

  /**
   * Per-socket colour pickers, mirroring RSDose's per-head tube colours.
   * The chosen colour drives the socket's pipe (see PowerSocket._pipe_path).
   */
  private _editor_socket_colors(): TemplateResult {
    const count = Number(this.config?.sockets_nb ?? 0);
    const rows: TemplateResult[] = [];
    for (let socket = 1; socket <= count; socket++) {
      rows.push(this._editor_socket_color(socket));
    }
    return html`<table>
      <tr>
        <th colspan="1">${i18n._("sockets_colors")}</th>
      </tr>
      ${rows}
      <datalist id="RedSeaColors">
        <option>#8c4394</option>
        <option>#0081c5</option>
        <option>#008264</option>
        <option>#64a04b</option>
        <option>#582900</option>
        <option>#f04e99</option>
        <option>#f14b4c</option>
        <option>#f08f37</option>
        <option>#d9d326</option>
        <option>#FFFFFF</option>
      </datalist>
    </table>`;
  }

  /**
   * One colour picker row for a socket.
   * @param socket_id: the 1-based socket number
   */
  private _editor_socket_color(socket_id: number): TemplateResult {
    const socket_conf = merge(
      this.config.sockets.common,
      this.config.sockets["socket_" + socket_id] ?? {},
    );
    const color = rgbToHex("rgb(" + socket_conf.color + ");");
    const name_entity = this._sockets[socket_id]?.entities?.name;
    const socket_name =
      name_entity && this._hass?.states[name_entity.entity_id]?.state;
    return html`<tr>
      <td class="config_color">
        <input
          type="color"
          id="socket_${socket_id}-color"
          value="${color}"
          @change="${(e: Event) =>
            this._handle_socket_color_change(socket_id, e)}"
          @input="${(e: Event) =>
            this._handle_socket_color_change(socket_id, e)}"
          list="RedSeaColors"
        />
        <label class="tab-label"
          >${socket_id}${socket_name ? " — " + socket_name : ""}</label
        >
      </td>
    </tr>`;
  }

  /**
   * Persist a socket's colour under conf[model].devices[key].sockets.socket_N.
   * @param socket: the 1-based socket number
   * @param event: the colour input change event
   */
  private _handle_socket_color_change(socket: number, event: Event): void {
    const hex = (event.target as HTMLInputElement).value;
    const rgb = hexToRgb(hex);
    if (rgb === null) {
      return;
    }
    const target = this._writable_socket_config(socket);
    if (!target) {
      return;
    }
    target.socket_conf.color = rgb;
    this.fire_config_changed(target.config);
  }

  /**
   * Copy of the card configuration ready to receive an option of a socket,
   * with the socket entry to write it in (see writable_device_config()).
   * @param socket: the 1-based socket number
   * @return the configuration and the socket entry inside it, or null when
   *         the strip is unknown
   */
  private _writable_socket_config(
    socket: number,
  ): { config: any; socket_conf: any } | null {
    const target = this.writable_device_config();
    if (!target) {
      return null;
    }
    const is_map = (value: any) => value !== null && typeof value === "object";
    const entry = target.entry;
    if (!is_map(entry.sockets)) entry.sockets = {};
    const key = "socket_" + socket;
    if (!is_map(entry.sockets[key])) entry.sockets[key] = {};
    return { config: target.config, socket_conf: entry.sockets[key] };
  }

  // ── Pending schedules ─────────────────────────────────────────────────

  /**
   * Schedules written to the strip but not yet read back.
   *
   * A write is acknowledged before the strip serves the new programme, so
   * for a few seconds the mode sensor still carries the previous one.
   * Showing that would make a save look like it was ignored. The editor is
   * rebuilt on every open, so the note has to outlive it and lives here.
   *
   * Each entry keeps the attribute as it read at save time: once the device
   * reports something else, the refresh has landed and the note is dropped —
   * whatever the device says then wins, including a rejected write.
   */
  private _pending_schedules = new Map<
    number,
    { intervals: unknown[]; snapshot: string }
  >();

  /**
   * Remember a schedule just written, pending the device reading it back.
   * @param socket: the 0-based socket number used by the device API
   * @param intervals: the programme that was sent
   * @param snapshot: the attribute as it read before the write
   */
  set_pending_schedule(
    socket: number,
    intervals: unknown[],
    snapshot: string,
  ): void {
    this._pending_schedules.set(socket, { intervals, snapshot });
  }

  /**
   * Forget a pending schedule, when the write it stood for did not happen.
   *
   * A failed write triggers no re-read, so nothing would ever come along to
   * clear the note: it would keep showing a programme the device never got.
   * @param socket: the 0-based socket number used by the device API
   */
  clear_pending_schedule(socket: number): void {
    this._pending_schedules.delete(socket);
  }

  /**
   * The schedule to show for a socket while a write settles.
   * @param socket: the 0-based socket number used by the device API
   * @param current: the attribute the device reports now
   * @return the pending programme, or null once the device has caught up
   */
  pending_schedule(socket: number, current: string): unknown[] | null {
    const pending = this._pending_schedules.get(socket);
    if (!pending) {
      return null;
    }
    if (pending.snapshot !== current) {
      this._pending_schedules.delete(socket);
      return null;
    }
    return pending.intervals;
  }

  // ── Socket links ──────────────────────────────────────────────────────

  /**
   * Per-socket pickers binding a socket to a device known to Home Assistant.
   *
   * The link lives in the card configuration rather than on the strip: the
   * firmware has no notion of what is plugged into a socket, and the editor
   * is the only place able to persist a card's own configuration.
   */
  private _editor_socket_links(): TemplateResult {
    // A socket cannot power the strip it belongs to. The registry id is the
    // usual handle; the config entry is the fallback when the card was given
    // a device record that carries no id.
    const own = this.device?.elements?.[0];
    const own_id = own?.id ?? own?.primary_config_entry ?? null;
    const candidates = list_linkable_devices(this._hass, own_id);
    const count = Number(this.config?.sockets_nb ?? 0);

    const rows: TemplateResult[] = [];
    for (let socket = 1; socket <= count; socket++) {
      rows.push(this._editor_socket_link_row(socket, candidates));
    }

    return html`<table>
      <tr>
        <th colspan="2">${i18n._("linked_device")}</th>
      </tr>
      ${rows}
    </table>`;
  }

  /**
   * One picker row: the socket's own name when it has one, then the list.
   * @param socket: the 1-based socket number
   * @param candidates: the devices offered for linking
   */
  private _editor_socket_link_row(
    socket: number,
    candidates: { value: string; text: string }[],
  ): TemplateResult {
    const selected = this.linked_device_id(socket);
    const socket_name =
      this._sockets[socket]?.entities?.name &&
      this._hass?.states[this._sockets[socket].entities.name.entity_id]?.state;

    return html`<tr>
        <td>
          <label for="linked_device_${socket}">
            ${socket}${socket_name ? " — " + socket_name : ""}
          </label>
        </td>
        <td>
          <select
            id="linked_device_${socket}"
            .value="${selected ?? ""}"
            @change="${(e: Event) => this._handle_socket_link_change(socket, e)}"
          >
            <option value="" ?selected=${!selected}>
              ${i18n._("no_device")}
            </option>
            <option
              value="${OTHER_DEVICE_VALUE}"
              ?selected=${selected === OTHER_DEVICE_VALUE}
            >
              ${i18n._("other_device")}
            </option>
            ${candidates.map(
              (candidate) => html`
                <option
                  value="${candidate.value}"
                  ?selected=${candidate.value === selected}
                >
                  ${candidate.text}
                </option>
              `,
            )}
          </select>
        </td>
      </tr>
      ${this._editor_equipment_row(socket)}`;
  }

  /**
   * The picker of the equipment of the catalog, under the device one.
   *
   * Only shown when the reef_maintenance integration serves the catalog; a
   * socket linked to a device has none (the two are exclusive).
   * @param socket: the 1-based socket number
   */
  private _editor_equipment_row(socket: number): TemplateResult {
    const view = this._equipment();
    if (!view) {
      return html``;
    }
    const selected = this.linked_equipment(socket) ?? "";
    const linked_device = this.linked_device_id(socket) !== null;
    if (selected && !this._kept_asked) {
      this._refresh_kept();
    }
    const groups = equipment_groups(
      view,
      this._hass?.language ?? "en",
      (name) => i18n._("equipment_any", { category: name }),
    );
    return html`<tr>
      <td>
        <label for="linked_equipment_${socket}">
          ${i18n._("linked_equipment")}
        </label>
      </td>
      <td>
        <select
          id="linked_equipment_${socket}"
          .value="${selected}"
          ?disabled=${linked_device}
          @change="${(e: Event) =>
            this._handle_socket_equipment_change(socket, e)}"
        >
          <option value="" ?selected=${!selected}>
            ${i18n._("no_device")}
          </option>
          ${groups.map(
            (group) => html`
              <optgroup label="${group.name}">
                ${group.options.map(
                  (option) => html`
                    <option
                      value="${option.value}"
                      ?selected=${option.value === selected}
                    >
                      ${option.text}
                    </option>
                  `,
                )}
              </optgroup>
            `,
          )}
        </select>
        ${selected ? this._maintenance_controls(socket) : nothing}
      </td>
    </tr>`;
  }

  /**
   * Keep (or stop keeping) the maintenance of the linked equipment: the
   * reef_maintenance integration creates it with the tasks of the catalog.
   * @param socket: the 1-based socket number
   */
  private _maintenance_controls(socket: number): TemplateResult {
    const id = this.linked_maintenance(socket);
    const kept = id ? this._kept?.find((e) => e.equipment_id === id) : null;
    if (kept) {
      return html`<div class="maintenance_link">
        ${i18n._("maintenance_kept", { count: kept.tasks.length })}
        <button
          @click="${() => this._handle_stop_maintenance(socket, kept.equipment_id)}"
        >
          ${i18n._("maintenance_stop")}
        </button>
      </div>`;
    }
    return html`<div class="maintenance_link">
      <button @click="${() => this._handle_keep_maintenance(socket)}">
        ${i18n._("maintenance_keep")}
      </button>
    </div>`;
  }

  /**
   * Create the equipment in reef_maintenance and remember its id.
   * @param socket: the 1-based socket number
   */
  private async _handle_keep_maintenance(socket: number): Promise<void> {
    const link = this.linked_equipment(socket);
    if (!link) {
      return;
    }
    const id = await keep_maintenance(this._hass, link);
    if (!id) {
      return;
    }
    const target = this._writable_socket_config(socket);
    if (target) {
      target.socket_conf.linked_maintenance = id;
      this.fire_config_changed(target.config);
    }
    this._refresh_kept();
  }

  /**
   * Remove the equipment from reef_maintenance and forget its id.
   * @param socket: the 1-based socket number
   * @param equipment_id: the equipment to remove
   */
  private async _handle_stop_maintenance(
    socket: number,
    equipment_id: string,
  ): Promise<void> {
    // Gone already (removed from the integration): the link is dropped anyway
    await drop_maintenance(this._hass, equipment_id);
    const target = this._writable_socket_config(socket);
    if (target) {
      delete target.socket_conf.linked_maintenance;
      this.fire_config_changed(target.config);
    }
    this._refresh_kept();
  }

  /**
   * Equipment of the catalog linked to a socket, if any.
   *
   * A socket feeds either a device Home Assistant knows (`linked_device`) or
   * a piece of equipment of the reeftech-catalog it cannot talk to (heater,
   * fan...): the editor keeps the two exclusive, and a device wins if both
   * are somehow there.
   * @param socket: the 1-based socket number
   * @return an item id, `category:<id>`, or null when nothing is linked
   */
  linked_equipment(socket: number): string | null {
    if (this.linked_device_id(socket)) {
      return null;
    }
    const linked = this.config?.sockets?.["socket_" + socket]?.linked_equipment;
    return typeof linked === "string" && linked.length > 0 ? linked : null;
  }

  /** Whether the equipment catalog was asked for by this card */
  private _equipment_asked = false;

  /**
   * The equipment catalog, once the integration served it.
   *
   * Asked for the first time it is needed; the sockets are drawn again when
   * it arrives. Without the reef_maintenance integration it never does, and
   * a linked equipment is then simply not drawn.
   */
  private _equipment(): EquipmentView | null {
    const view = cached_equipment();
    if (!view && !this._equipment_asked && this._hass) {
      this._equipment_asked = true;
      void load_equipment(this._hass).then((loaded) => {
        if (!loaded) return;
        this.requestUpdate();
        for (const socket of this._sockets) {
          socket?.power_socket?.requestUpdate();
        }
      });
    }
    return view;
  }

  /**
   * Equipment kept by reef_maintenance for a socket's linked equipment: the
   * maintenance of what is plugged in (`linked_maintenance` of the socket).
   * @param socket: the 1-based socket number
   * @return the equipment id, or null when none is kept
   */
  linked_maintenance(socket: number): string | null {
    const kept = this.config?.sockets?.["socket_" + socket]?.linked_maintenance;
    return typeof kept === "string" && kept.length > 0 ? kept : null;
  }

  /** The equipments reef_maintenance keeps, null until asked for */
  private _kept: KeptEquipment[] | null = null;
  private _kept_asked = false;

  /** Ask reef_maintenance what it keeps (once, again after a change). */
  private _refresh_kept(): void {
    this._kept_asked = true;
    void list_kept(this._hass).then((kept) => {
      this._kept = kept;
      this.requestUpdate();
    });
  }

  /** What is drawn for the equipment linked to a socket, if known. */
  private _equipment_visual(socket: number): EquipmentVisual | null {
    return equipment_visual(
      this._equipment(),
      this.linked_equipment(socket),
      this._hass?.language ?? "en",
    );
  }

  /**
   * Device currently linked to a socket, if any.
   * @param socket: the 1-based socket number
   * @return the Home Assistant device id, or null when nothing is linked
   */
  linked_device_id(socket: number): string | null {
    const linked = this.config?.sockets?.["socket_" + socket]?.linked_device;
    return typeof linked === "string" && linked.length > 0 ? linked : null;
  }

  /**
   * Thumbnail of the device linked to a socket.
   *
   * Pictures come from the dedicated `subdevices` folder rather than from
   * each model's own mapping: those are full-size device shots, drawn to be
   * the whole card, and shrinking one to socket size reads as a smudge.
   *
   * A ReefRun pump is pictured by what it drives, not by its controller: the
   * two channels look nothing alike on a tank, and the controller has no
   * plug of its own anyway.
   * @param socket: the 1-based socket number
   * @return the image URL, or null when the model has no picture
   */
  linked_device_image(socket: number): string | null {
    const device_id = this.linked_device_id(socket);
    if (!device_id) {
      return this._equipment_visual(socket)?.image ?? null;
    }
    const model = this._linked_model(socket, device_id);
    // The role is tried first and the model only as a fallback. Keying on
    // the controller's model instead would tie this to the exact string the
    // firmware reports, and a pump is better pictured by its job anyway.
    const file =
      SUB_DEVICE_IMAGES[this._pump_role(socket)] ?? SUB_DEVICE_IMAGES[model];
    // MQTT appliances have no picture of their own yet.
    return file ? String(file) : null;
  }

  /**
   * Hardware id of the device linked to a socket.
   *
   * Navigation names its target by hardware id, so the linked device's
   * registry entry is translated into the same handle the ReefControl link
   * uses. Sub-devices carry their parent's id, which is what makes a pump
   * resolve to the controller card that can actually draw it.
   * @param socket: the 1-based socket number
   * @return the hardware id, or an empty string when there is nothing linked
   */
  linked_device_hwid(socket: number): string {
    const device_id = this.linked_device_id(socket);
    if (!device_id) {
      return "";
    }
    const dev: any = this._hass?.devices?.[device_id];
    if (dev?.model_id) {
      return String(dev.model_id);
    }
    const ident = dev?.identifiers?.[0];
    // Entries created before model_id existed still carry the id here.
    return Array.isArray(ident) && ident[0] === "redsea"
      ? String(ident[1])
      : "";
  }

  /**
   * Icon for a socket's switch, reflecting what is plugged into it.
   *
   * A socket showing a generic plug tells the user nothing they did not
   * already know. Once a device is linked, its own drawing says at a glance
   * which appliance the switch controls.
   * @param socket: the 1-based socket number
   * @param on: whether the socket is currently powered
   * @return the full icon name, generic when the device has no drawing
   */
  linked_device_icon(socket: number, on: boolean): string {
    const fallback = on ? DEFAULT_SOCKET_ICONS.on : DEFAULT_SOCKET_ICONS.off;
    const device_id = this.linked_device_id(socket);
    if (!device_id) {
      // Equipment of the catalog: the icon of its category (the picture,
      // when it has one, is drawn by the socket itself)
      return this._equipment_visual(socket)?.icon ?? fallback;
    }
    if (device_id === OTHER_DEVICE_VALUE) {
      return OTHER_DEVICE_ICON;
    }
    const model = this._linked_model(socket, device_id);
    // As for the thumbnail, a pump is described by its job rather than by
    // the controller's model, which both its channels share.
    const icon =
      SUB_DEVICE_ICONS[this._pump_role(socket)] ?? SUB_DEVICE_ICONS[model];
    return icon ? `${icon}-${on ? "on" : "off"}` : fallback;
  }

  /**
   * Model of the device linked to a socket, resolved when it is ambiguous.
   *
   * Some models cover several appliances (Aqua Medic's "DC Runner" is both
   * the return pump and the skimmer) and are told apart by a role entity,
   * the same resolution the card uses to pick which device to draw. When
   * that entity cannot be read — a device disabled in Home Assistant has
   * none — the model recorded by the editor at link time is used instead.
   * @param socket: the 1-based socket number
   * @param device_id: the registry id of the device linked to it
   * @return the concrete model, or "" when nothing usable is linked
   */
  private _linked_model(socket: number, device_id: string): string {
    const dev: any = this._hass?.devices?.[device_id];
    const raw = String(dev?.model ?? "");
    if (!dev || !raw) {
      return raw;
    }
    const info = { name: String(dev.name ?? ""), elements: [dev] };
    const domain = domain_of(dev.identifiers, dev);
    const found = ambiguous_model_of(this._hass, info, domain, raw);
    if (found && !found.entity_id) {
      const stored = this.config?.sockets?.["socket_" + socket]?.linked_model;
      if (typeof stored === "string" && stored) {
        return stored;
      }
    }
    return resolve_device_model(this._hass, info, domain, raw);
  }

  /**
   * Which job a linked ReefRun pump is doing.
   *
   * The channel's role lives on the pump's own `type` entity, the same one
   * the ReefRun card reads to decide which element to draw.
   * @param device_id: the pump's Home Assistant device id
   * @return "return", "skimmer", or "" when the role cannot be read
   */
  private _pump_role(socket: number): string {
    const live = this._linked_entity_state(socket, "type");
    if (live) {
      return live;
    }
    // A device disabled in Home Assistant exposes no entities, so its role
    // can no longer be read. The editor recorded it when the link was made,
    // which keeps the picture right instead of dropping it.
    const stored = this.config?.sockets?.["socket_" + socket]?.linked_role;
    return typeof stored === "string" ? stored : "";
  }

  /**
   * Operating mode of the device linked to a socket.
   *
   * Entities are matched on their translation key, the same convention
   * `_populate_entities` uses, so this follows a device renamed in Home
   * Assistant.
   * @param socket: the 1-based socket number
   * @return the mode state, or null when there is none to read
   */
  linked_device_mode(socket: number): string | null {
    return this._linked_entity_state(socket, "mode");
  }

  /**
   * State of one of the linked device's entities, found by translation key.
   *
   * Entities are matched on their translation key, the same convention
   * `_populate_entities` uses, so this follows a device renamed in Home
   * Assistant. A disabled device has no entities at all and reads as null.
   * @param socket: the 1-based socket number
   * @param key: the entity's translation key
   * @return the state, or null when there is none to read
   */
  private _linked_entity_state(socket: number, key: string): string | null {
    return this._entity_state_of(this.linked_device_id(socket), key);
  }

  /**
   * State of a given device's entity, found by translation key.
   * @param device_id: the device's Home Assistant id
   * @param key: the entity's translation key
   * @return the state, or null when there is none to read
   */
  private _entity_state_of(
    device_id: string | null,
    key: string,
  ): string | null {
    if (!device_id || !this._hass?.entities) {
      return null;
    }
    for (const entity of Object.values(this._hass.entities) as any[]) {
      if (entity?.device_id === device_id && entity?.translation_key === key) {
        return this._hass.states?.[entity.entity_id]?.state ?? null;
      }
    }
    return null;
  }

  /**
   * How the linked thumbnail should be drawn, from the appliance's mode.
   *
   * Running normally it is shown plain; switched off it is greyed; anything
   * else — manual, an unknown mode, a device gone unavailable — blinks,
   * because a socket whose appliance is not following its schedule is worth
   * noticing.
   * @param socket: the 1-based socket number
   * @return the CSS class to apply, empty for the normal state
   */
  linked_device_class(socket: number): string {
    // Only Red Sea devices report a status this reading understands: an
    // appliance from another integration (Aqua Medic...) names its entities
    // differently and would blink for no reason, so it is drawn plain.
    const device_id = this.linked_device_id(socket);
    // Nothing linked, or an appliance unknown to Home Assistant: no state
    // to read
    if (!device_id || device_id === OTHER_DEVICE_VALUE) {
      return "";
    }
    const linked = this._hass?.devices?.[device_id];
    const domain = domain_of(linked?.identifiers, linked);
    if (domain !== undefined && domain !== "redsea") {
      return "";
    }
    const mode = this.linked_device_mode(socket);
    if (mode === "auto") {
      return "";
    }
    if (mode === "off") {
      return "linked-off";
    }
    if (mode === null) {
      // A ReefRun pump carries no mode — that lives on the controller — and
      // reports its health as a state instead. Anything but a pump running
      // normally is worth a look.
      const state = this._linked_entity_state(socket, "state");
      if (state !== null) {
        return state === "operational" ? "" : "blink-alert";
      }
    }
    return "blink-alert";
  }

  /**
   * Persist a socket link into the card configuration.
   *
   * Clearing a link removes the key rather than storing an empty string, so
   * a configuration never accumulates dead entries.
   * @param socket: the 1-based socket number
   * @param event: the select change event
   */
  private _handle_socket_link_change(socket: number, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const target = this._writable_socket_config(socket);
    if (!target) {
      return;
    }
    const socket_conf = target.socket_conf;
    if (value) {
      // A device and a piece of equipment of the catalog exclude each other
      delete socket_conf.linked_equipment;
      delete socket_conf.linked_maintenance;
      socket_conf.linked_device = value;
      // A ReefRun pump is pictured by its job, which is readable now but not
      // once the device is disabled in Home Assistant. Recording it here
      // keeps the thumbnail right for as long as the link lasts.
      const role = this._entity_state_of(value, "type");
      if (role) {
        socket_conf.linked_role = role;
      } else {
        delete socket_conf.linked_role;
      }
      // Same for an ambiguous model (Aqua Medic DC Runner): its resolved
      // form is kept, but only when it differs from what the registry says.
      const dev: any = this._hass?.devices?.[value];
      const raw = String(dev?.model ?? "");
      const resolved = raw
        ? resolve_device_model(
            this._hass,
            { name: String(dev.name ?? ""), elements: [dev] },
            domain_of(dev.identifiers, dev),
            raw,
          )
        : raw;
      if (resolved && resolved !== raw) {
        socket_conf.linked_model = resolved;
      } else {
        delete socket_conf.linked_model;
      }
    } else {
      delete socket_conf.linked_device;
      delete socket_conf.linked_role;
      delete socket_conf.linked_model;
    }

    this.fire_config_changed(target.config);
  }

  /**
   * The equipment picker changed: keep the link in the socket's configuration.
   * @param socket: the 1-based socket number
   * @param event: the change event of the picker
   */
  private _handle_socket_equipment_change(socket: number, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const target = this._writable_socket_config(socket);
    if (!target) {
      return;
    }
    // The tasks kept for the former equipment stay in reef_maintenance (their
    // history is worth keeping); the socket just stops pointing at them
    delete target.socket_conf.linked_maintenance;
    if (value) {
      target.socket_conf.linked_equipment = value;
    } else {
      delete target.socket_conf.linked_equipment;
    }
    this.fire_config_changed(target.config);
  }
}

// ── Concrete subclasses ───────────────────────────────────────────────────────

export class RSPower6 extends RSPower {}

class RSPowerEN extends RSPower {
  constructor() {
    super();
    this.initial_config = config2;
  }
}

export class RSPower8 extends RSPowerEN {}
