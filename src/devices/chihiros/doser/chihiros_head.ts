/**
 * A head of a Chihiros dosing pump: the Reefdoser EVO head (bottle, level,
 * circle of the day, tubes of the head colour), which already reads its
 * schedule switch under the ReefDose name (`schedule_enabled`). The pump has
 * no manual run: the head never shows one running.
 *
 * Its program is edited with the ReefDose schedule editor: reeftank gives it
 * in the ReefDose shape whatever the head's integration (`doser_schedule`
 * sensor: the program, the types the integration takes, how many intervals)
 * and sends it back with its `doser_schedule` service.
 *
 * The pump cannot give its program back: one set in the vendor's app is only
 * known by the doses the pump counts. reeftank then says `external`, and
 * after a whole day what the program looks like (`observed`).
 */
import { AMEvoHead } from "../../aquamedic/evodoser/evo_head";
import type { ScheduleEditor } from "../../redsea/rsdose/dose_head.dialog_func_ext";

/** Minutes offered for the 24-hour program: every five. */
const MINUTES = Array.from({ length: 12 }, (_x, i) => String(i * 5));

export class ChihirosHead extends AMEvoHead {
  /** Device id of the pump (the reeftank service names it). */
  pump_device_id(): string | undefined {
    return (this.device as any)?.device?.elements?.[0]?.id;
  }

  private _program(): Record<string, any> | null {
    const sensor = this.get_entity("doser_schedule");
    const state = sensor ? this._hass?.states?.[sensor.entity_id] : null;
    return state ? (state.attributes ?? {}) : null;
  }

  /** The head runs a program set in the vendor's app: its switch, off until
   * a program is saved from Home Assistant, does not tell. */
  override is_on(): boolean {
    if (this.device_state && this._program()?.external) return true;
    return super.is_on();
  }

  /** The editor of the head's program, fed and saved through reeftank. */
  schedule_editor(): ScheduleEditor | null {
    const attributes = this._program();
    if (!attributes) return null;
    const caps = attributes.capabilities ?? {};
    const program = attributes.external
      ? attributes.observed
      : attributes.schedule;
    const schedule = program?.type ? program : null;
    const minutes = [...MINUTES];
    if (
      schedule?.min !== undefined &&
      !minutes.includes(String(schedule.min))
    ) {
      minutes.push(String(schedule.min));
      minutes.sort((a, b) => Number(a) - Number(b));
    }
    return {
      schedule,
      daily_dose: Number(schedule?.dd ?? 0),
      types: caps.types ?? ["single", "timer"],
      minutes,
      timer_max: caps.timer_max ?? 4,
      custom_max: caps.custom_max ?? 1,
      hourly_min_dd: (caps.min_dose ?? 0.2) * 24,
      save: (hass: any, program: Record<string, any>) =>
        hass.callService("reeftank", "doser_schedule", {
          device_id: this.pump_device_id(),
          head: this.config.id,
          schedule: program,
        }),
    };
  }
}
