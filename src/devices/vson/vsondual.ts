/**
 * VSON WP8615 dual-port feeder view (ha-vson-component).
 *
 * The WP8621 cloud view with two ports: each one has its last feeding, its
 * scheduled-feeding toggle and its "feed now" button, and lets its own
 * pellets fall. The feeder reports neither its reserve nor its trap.
 */

import { html, TemplateResult } from "lit";

import i18n from "../../translations/myi18n";
import { format_short } from "../../base/messages_format";
import { FEEDER_PORTS, type FeederPort } from "../../utils/vson_feeder";
import { FEEDING_MS, PELLETS, VSONCloudFeeder } from "./vsoncloud";
import { config } from "./vsondual.mapping";

export class VSONDualFeeder extends VSONCloudFeeder {
  // Ports feeding now, with the timer ending their animation
  private _port_timers = new Map<FeederPort, ReturnType<typeof setTimeout>>();

  constructor() {
    super();
    this.initial_config = config as any;
  }

  override config_model(): string {
    return "WP8615";
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const timer of this._port_timers.values()) clearTimeout(timer);
    this._port_timers.clear();
  }

  /** One picture whatever the state. */
  protected override _picture(): string {
    return String(config.background_img);
  }

  /**
   * Give one portion from a port, and run its pellet animation.
   * @param port: the port
   */
  private _feed_port(port: FeederPort): void {
    this._call("button", "press", `feed_${port}`);
    clearTimeout(this._port_timers.get(port));
    this._port_timers.set(
      port,
      setTimeout(() => {
        this._port_timers.delete(port);
        this.requestUpdate();
      }, FEEDING_MS),
    );
    this.requestUpdate();
  }

  /**
   * Toggle the scheduled feeding of a port.
   * @param port: the port
   */
  private _toggle_port_schedule(port: FeederPort): void {
    const role = `schedule_${port}` as const;
    const on = this._role_state(role) === "on";
    this._call("switch", on ? "turn_off" : "turn_on", role);
  }

  /** The feeder, with the pellets of each port. */
  protected override _render_stage(online: boolean): TemplateResult {
    return html`
      <div class="ff-stage dual ${online ? "" : "offline"}">
        ${this._render_elements(true)}
        <div class="ff-pic">
          <img
            class="ff-img"
            alt="${this.device?.name ?? ""}"
            src="${this._picture()}"
            @click="${() => this._more_info("online")}"
          />
          ${FEEDER_PORTS.filter((port) => this._port_timers.has(port)).map(
            (port) =>
              html`<div class="ff-pellets ${port}" aria-hidden="true">
                ${Array.from(
                  { length: PELLETS },
                  (_, i) =>
                    html`<span style="--i:${i};--x:${(i * 37) % 100}%"></span>`,
                )}
              </div>`,
          )}
        </div>
      </div>
    `;
  }

  /** Controls of the panel: one block per port, then the firmware. */
  protected override _render_controls(): TemplateResult {
    const firmware = this._role_state("firmware");
    return html`
      <div class="ff-ports">
        ${FEEDER_PORTS.map((port) => this._render_port(port))}
      </div>
      ${
        firmware
          ? html`<div
              class="ff-version"
              title="${i18n._("feeder_firmware")}"
              @click="${() => this._more_info("firmware")}"
            >
              <ha-icon icon="mdi:chip"></ha-icon><span>${firmware}</span>
            </div>`
          : ""
      }
    `;
  }

  /**
   * Last feeding, schedule and feed button of a port.
   * @param port: the port
   */
  private _render_port(port: FeederPort): TemplateResult {
    const entities = this._get_entities();
    const feeding = this._port_timers.has(port);
    const schedule_on = this._role_state(`schedule_${port}`) === "on";
    const last = format_short(
      this._role_state(`last_feed_time_${port}`),
      this._hass,
    );
    return html`
      <div class="ff-port ${port}">
        <div class="ff-port-name">${i18n._(`feeder_${port}`)}</div>
        <div
          class="ff-port-last"
          title="${i18n._("feeder_last_feed")}"
          @click="${() => this._more_info(`last_feed_time_${port}`)}"
        >
          <ha-icon icon="mdi:clock-check-outline"></ha-icon>
          <span>${last || "--"}</span>
        </div>
        ${
          entities[`schedule_${port}`]
            ? html`<button
                class="ff-port-schedule ${schedule_on ? "on" : ""}"
                title="${i18n._("feeder_schedule")}"
                aria-pressed="${schedule_on ? "true" : "false"}"
                @click="${() => this._toggle_port_schedule(port)}"
              >
                <ha-icon
                  icon="${
                    schedule_on
                      ? "mdi:calendar-check"
                      : "mdi:calendar-remove-outline"
                  }"
                ></ha-icon>
                <span>${i18n._(schedule_on ? "feeder_on" : "feeder_off")}</span>
              </button>`
            : ""
        }
        <button
          class="ff-feed ${feeding ? "running" : ""}"
          ?disabled="${feeding || !entities[`feed_${port}`]}"
          @click="${() => this._feed_port(port)}"
        >
          <ha-icon icon="${feeding ? "mdi:pinwheel" : "mdi:fish"}"></ha-icon>
          ${i18n._(feeding ? "feeder_feeding" : "feeder_feed_now")}
        </button>
      </div>
    `;
  }
}

export default VSONDualFeeder;
