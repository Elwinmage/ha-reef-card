/**
 * Resolution of an animated canvas, measured (option `adaptive_resolution`):
 * when the display cannot keep the wanted frame rate over a few seconds, the
 * pixel ratio steps down; a higher one is tried again now and then, less and
 * less often when it fails. Also measures the frame rate (`show_fps`).
 *
 * Same logic as RestScale in pace.js of ha-house-view-component.
 */

const FLOOR = 0.6; // never below this many pixels per screen pixel
const STEP = 0.8; // one step down (a third fewer pixels), or back up
const WINDOW = 2000; // ms of frames looked at before the ratio changes
const MIN_FRAMES = 10; // frames a window needs to count
const SLOW = 0.5; // share of slow frames stepping the ratio down
const OK = 0.1; // share of slow frames below which a try holds
const RETRY = 30000; // ms before a higher ratio is tried again
const RETRY_MAX = 480000; // the delay doubles after each failed try, up to this
const SMOOTH = 0.9; // weight of the past in the measured frame rate

export class RestScale {
  /** Measure and adapt (false: always `top`). */
  readonly adapt: boolean;
  /** Frames per second, measured. */
  fps = 0;
  /** Pixels per screen pixel to draw with. */
  ratio: number;
  top = Infinity;
  wait = RETRY;
  trying = false;
  private _low = FLOOR;
  private _try_at = Infinity;
  private _start = 0;
  private _n = 0;
  private _slow = 0;

  constructor(top: number, adapt: boolean = true) {
    this.adapt = adapt;
    this.ratio = top;
    this.set_top(top);
  }

  /** The highest ratio changed (screen, zoom of the browser, options). */
  set_top(top: number): void {
    // a ratio at the top follows it; a lowered one stays where it was learnt
    const at_top = !this.adapt || this.ratio >= this.top;
    this.top = top;
    this._low = Math.min(FLOOR, top);
    this.ratio = at_top ? top : Math.min(top, Math.max(this._low, this.ratio));
  }

  private _open(now: number): void {
    this._start = now;
    this._n = 0;
    this._slow = 0;
  }

  /**
   * @param now ms
   * @param dt ms since the previous drawn frame
   * @param wanted ms between two frames when the display keeps up
   * @return the ratio to draw with
   */
  next(now: number, dt: number, wanted: number): number {
    if (dt > 0 && dt < 1000)
      this.fps = this.fps
        ? this.fps * SMOOTH + (1000 / dt) * (1 - SMOOTH)
        : 1000 / dt;
    if (!this.adapt) return this.ratio;
    if (dt >= 1000 || !this._start) {
      this._open(now); // a pause (hidden tab) or the first frame
      return this.ratio;
    }
    this._n++;
    if (dt > Math.max(wanted * 1.4, 40)) this._slow++;
    if (now - this._start < WINDOW || this._n < MIN_FRAMES) return this.ratio;
    const share = this._slow / this._n;
    if (share > SLOW && this.ratio > this._low) {
      this.ratio = Math.max(this._low, this.ratio * STEP);
      if (this.trying) this.wait = Math.min(RETRY_MAX, this.wait * 2);
      this.trying = false;
      this._try_at = now + this.wait;
    } else if (this.trying && share <= OK) {
      this.trying = false; // the higher ratio holds
      this.wait = RETRY;
      this._try_at = this.ratio < this.top ? now + this.wait : Infinity;
    } else if (!this.trying && this.ratio < this.top && now >= this._try_at) {
      this.ratio = Math.min(this.top, this.ratio / STEP);
      this.trying = true;
    }
    this._open(now);
    return this.ratio;
  }
}
