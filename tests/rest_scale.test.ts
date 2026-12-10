import { describe, expect, it } from "vitest";

import { RestScale } from "../src/utils/rest_scale";

/** Frames of `dt` ms for `ms` ms from `t0`; returns the time reached. */
function run(s: RestScale, t0: number, ms: number, dt: number): number {
  let t = t0;
  while (t < t0 + ms) {
    t += dt;
    s.next(t, dt, 1000 / 24);
  }
  return t;
}

describe("resolution measured against the frame rate", () => {
  it("keeps the full resolution on a display that keeps up", () => {
    const s = new RestScale(2);
    run(s, 1, 10000, 1000 / 30);
    expect(s.ratio).toBe(2);
    expect(Math.round(s.fps)).toBe(30);
  });

  it("steps down while slow, never below the floor", () => {
    const s = new RestScale(2);
    let t = run(s, 1, 2200, 100);
    expect(s.ratio).toBeCloseTo(1.6);
    t = run(s, t, 30000, 100);
    expect(s.ratio).toBeCloseTo(0.6);
    run(s, t, 3000, 100);
    expect(s.ratio).toBeCloseTo(0.6);
  });

  it("tries higher later and keeps it when it holds", () => {
    const s = new RestScale(2);
    let t = run(s, 1, 2200, 100);
    t = run(s, t, 31000, 1000 / 30);
    expect(s.ratio).toBe(2);
    expect(s.trying).toBe(true);
    run(s, t, 5000, 1000 / 30);
    expect(s.trying).toBe(false);
  });

  it("keeps trying while a try holds at a ratio still below the top", () => {
    const s = new RestScale(2);
    let t = run(s, 1, 4400, 100); // 1.28
    t = run(s, t, 31000, 1000 / 30); // try at 1.6
    expect(s.ratio).toBeCloseTo(1.6);
    t = run(s, t, 2100, 1000 / 30); // it holds: the next try comes later
    expect(s.trying).toBe(false);
    run(s, t, 31000, 1000 / 30);
    expect(s.ratio).toBe(2);
  });

  it("waits longer after a try that failed", () => {
    const s = new RestScale(1);
    let t = run(s, 1, 2200, 100);
    t = run(s, t, 31000, 1000 / 30);
    expect(s.ratio).toBe(1);
    t = run(s, t, 4400, 100);
    expect(s.ratio).toBeCloseTo(0.8);
    expect(s.wait).toBe(60000);
    // a window neither slow nor smooth enough leaves the try going
    const u = new RestScale(1);
    t = run(u, 1, 2200, 100);
    t = run(u, t, 31000, 1000 / 30);
    let k = 0;
    while (k < 40) {
      t += k % 4 ? 30 : 100;
      u.next(t, k % 4 ? 30 : 100, 1000 / 24);
      k++;
    }
    expect(u.trying).toBe(true);
  });

  it("leaves pauses out, and does nothing when not adapting", () => {
    const s = new RestScale(2);
    s.next(100, 0, 40);
    s.next(5000, 4900, 40);
    expect(s.ratio).toBe(2);
    const f = new RestScale(1.5, false);
    run(f, 1, 10000, 100);
    expect(f.ratio).toBe(1.5);
    f.set_top(0.75);
    expect(f.ratio).toBe(0.75);
  });

  it("follows a new top when at it, keeps a learnt ratio otherwise", () => {
    const s = new RestScale(2);
    run(s, 1, 2200, 100); // 1.6
    s.set_top(1.8);
    expect(s.ratio).toBeCloseTo(1.6);
    s.set_top(1);
    expect(s.ratio).toBe(1);
    s.set_top(3);
    expect(s.ratio).toBe(3);
  });
});
