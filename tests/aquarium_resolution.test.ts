import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/aquarium/index";

import { AquariumScene } from "../src/aquarium/scene";
import { ID_KEY } from "../src/utils/browser_profile";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.body.innerHTML = "";
});

describe("resolution of the life scene", () => {
  function scene(): { s: AquariumScene; canvas: HTMLCanvasElement } {
    const canvas = document.createElement("canvas");
    canvas.getBoundingClientRect = () =>
      ({ width: 100, height: 50 }) as DOMRect;
    return { s: new AquariumScene(canvas, null), canvas };
  }

  it("caps the pixel ratio and measures nothing when asked not to", () => {
    vi.stubGlobal("devicePixelRatio", 2);
    const { s, canvas } = scene();
    s.set_resolution({ max_ratio: 0.5 });
    expect(s.pixel_ratio).toBe(0.5);
    expect(canvas.width).toBe(50);
    s.set_resolution({ adaptive: false, max_ratio: 0 });
    expect(s.pixel_ratio).toBe(2);
    expect((s as any)._rest.adapt).toBe(false);
    s.set_resolution({ adaptive: false, max_ratio: 1.5 });
    expect(s.pixel_ratio).toBe(1.5);
    expect(s.fps).toBe(0);
  });

  it("lowers the resolution of a slow display, and measures its frame rate", () => {
    vi.stubGlobal("devicePixelRatio", 2);
    const { s } = scene();
    s.resize();
    const ticks: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
      ticks.push(cb),
    );
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    vi.spyOn(performance, "now").mockReturnValue(1000);
    vi.spyOn(s, "step").mockImplementation(() => undefined);
    vi.spyOn(s, "draw").mockImplementation(() => undefined);
    const resize = vi.spyOn(s, "resize");
    s.start();
    let t = 1000;
    for (let i = 0; i < 40; i++) {
      t += 100; // 10 frames a second
      ticks[ticks.length - 1](t);
    }
    expect(Math.round(s.fps)).toBe(10);
    expect(s.pixel_ratio).toBeCloseTo(1.6);
    expect(resize).toHaveBeenCalled();
    // a pause does not count as a slow frame
    s.stop();
    expect((s as any)._drawn_at).toBe(0);
  });
});

describe("options of the aquarium card per browser", () => {
  function card(): any {
    return document.createElement("reef-aquarium-card");
  }

  it("lays the overrides of this browser over the options", () => {
    localStorage.setItem(ID_KEY, "wall-1");
    const c = card();
    c.setConfig({
      aquarium: "",
      render: "full",
      browsers: { "wall-*": { render: "light", max_pixel_ratio: 0.75 } },
    });
    expect(c._config).toMatchObject({
      render: "light",
      max_pixel_ratio: 0.75,
      browser: { id: "wall-1", keys: ["wall-*"] },
    });
    const set_resolution = vi.fn();
    c._scene = { set_resolution, stop: vi.fn() };
    c.setConfig({ aquarium: "", adaptive_resolution: false });
    expect(set_resolution).toHaveBeenCalledWith({
      adaptive: false,
      max_ratio: undefined,
    });
  });

  it("shows the frame rate while show_fps is on", async () => {
    vi.useFakeTimers();
    localStorage.setItem(ID_KEY, "wall-1");
    const c = card();
    c.setConfig({ aquarium: "", show_fps: true });
    expect(c._fps_timer).toBeNull(); // not on the page yet
    document.body.appendChild(c);
    await c.updateComplete;
    expect(c._fps_timer).not.toBeNull();
    // the preview has no stage: nothing to write in
    vi.advanceTimersByTime(500);
    const el = document.createElement("div");
    el.className = "fps";
    c.renderRoot.appendChild(el);
    vi.advanceTimersByTime(500);
    expect(el.textContent).toBe("0 fps · ×0.00");
    c._scene = {
      fps: 29.6,
      pixel_ratio: 0.8,
      set_resolution: vi.fn(),
      stop: vi.fn(),
    };
    c.setConfig({
      aquarium: "",
      show_fps: true,
      browsers: { "wall-1": {} },
    });
    vi.advanceTimersByTime(500);
    expect(el.textContent).toBe("30 fps · ×0.80 · wall-1");
    c.setConfig({ aquarium: "" });
    expect(c._fps_timer).toBeNull();
    c.setConfig({ aquarium: "", show_fps: true });
    c.remove();
    expect(c._fps_timer).toBeNull();
  });

  it("draws the corner of the frame rate in the view", async () => {
    const c = card();
    c.setConfig({ aquarium: "a1", show_fps: true });
    c._payload = {
      document: {
        id: "a1",
        name: "Reef",
        views: { v: { id: "v", name: "", regions: [], elements: [] } },
        waters: {},
      },
    };
    c._view_id = "v";
    document.body.appendChild(c);
    await c.updateComplete;
    expect(c.renderRoot.querySelector(".fps")).not.toBeNull();
  });
});
