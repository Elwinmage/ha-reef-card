/**
 * A head of the Reefdoser EVO: the ReefDose head (bottle, level, circle of
 * the day), with the tubes of the EVO and its own idea of "on".
 *
 * Its entities are those of one channel of ha-aquamedic-component, under the
 * names of the ReefDose head (see AMEvoDoser._populate_entities), so the
 * ReefDose drawing and dialogs work unchanged.
 */
import { css, html, svg } from "lit";

import { DoseHead } from "../../redsea/rsdose/dose_head";
import { OFF_COLOR } from "../../../utils/constants";

export class AMEvoHead extends DoseHead {
  /**
   * The circle of a head goes over the column of its neighbour (the rotors
   * are not above the bottles): the columns let the clicks through, only
   * what is drawn takes them. The tubes never do.
   */
  static override styles = [
    ...(DoseHead.styles as any[]),
    css`
      * {
        pointer-events: auto;
      }
      .pipe,
      .pipe * {
        pointer-events: none;
      }
    `,
  ];

  /**
   * Tubes of the head: from its suction pin to the bottle, and the short one
   * going to the tank. The SVG covers the whole box (see evo_pipe()).
   */
  override _pipe_path() {
    const pipe = this.config.pipe ?? {};
    const [width, height] = pipe.view ?? [1000, 1000];
    const color = this.state_on ? this.config.color : OFF_COLOR;
    const paths: string[] = pipe.paths ?? [];
    return html`
      <svg
        viewBox="0 0 ${width} ${height}"
        preserveAspectRatio="none"
        style="width:100%;height:100%;overflow:visible;stroke:none"
      >
        ${paths.map(
          (d) =>
            svg`<path d="${d}" fill="none" stroke="rgba(0,0,0,0.6)" stroke-width="13" stroke-linecap="round"></path>
            <path d="${d}" fill="none" stroke="rgb(${color})" stroke-width="9" stroke-linecap="round"></path>`,
        )}
      </svg>
    `;
  }

  /**
   * The head doses when the pump is on and the schedule of its channel is.
   * The EVO has no "not set up" state: a head without supplement still doses.
   */
  override is_on(): boolean {
    if (!this.device_state) return false;
    const schedule = this.entities?.["schedule_enabled"];
    if (!schedule || !this._hass) return true;
    return this._hass.states[schedule.entity_id]?.state !== "off";
  }

  /** The EVO has assisted dosing only: never in brine mode. */
  override brine_mode(): boolean {
    return false;
  }

  /** Whether the channel is running by hand (manual run switch on). */
  manual_running(): boolean {
    const run = this.entities?.["manual_run"];
    return !!run && this._hass?.states[run.entity_id]?.state === "on";
  }
}
