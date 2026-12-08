/**
 * Queue of the doses a Reefdoser EVO still gives today.
 *
 * The ReefDose reports its queue; the EVO does not, so the queue is read off
 * the dose tables of the heads (AMEvoDoser.dosing_queue_slots()) and drawn
 * like the ReefDose one.
 */
import { DosingQueue } from "../../redsea/rsdose/dosing_queue";

/** What the queue needs from its device. */
interface QueueSource {
  dosing_queue_slots(): { head: string; volume: number; time: number }[];
}

export class AMDosingQueue extends DosingQueue {
  // Last queue drawn, to redraw only when it changes
  _signature = "";

  override set hass(obj) {
    this._hass = obj;
    const signature = JSON.stringify(this._slots());
    if (signature !== this._signature) {
      this._signature = signature;
      this.requestUpdate();
    }
  }

  _slots() {
    return (
      (this.device as unknown as QueueSource)?.dosing_queue_slots?.() ?? []
    );
  }

  override render() {
    // Read by DosingQueue.render(), which draws the queue of a ReefDose
    this.stateObj = { attributes: { queue: this._slots() } } as any;
    return super.render();
  }
}
