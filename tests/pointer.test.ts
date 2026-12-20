// Pointer capture that never breaks a gesture (jsdom >= 31.1 throws, as
// browsers do, for a pointer that is not active).
import { describe, expect, it, vi } from "vitest";

import { capture_pointer, release_pointer } from "../src/utils/pointer";

describe("pointer capture", () => {
  it("captures and releases when the element can", () => {
    const el: any = document.createElement("div");
    el.setPointerCapture = vi.fn();
    el.releasePointerCapture = vi.fn();
    expect(capture_pointer(el, 3)).toBe(true);
    expect(el.setPointerCapture).toHaveBeenCalledWith(3);
    release_pointer(el, 3);
    expect(el.releasePointerCapture).toHaveBeenCalledWith(3);
  });

  it("swallows an inactive pointer instead of breaking the gesture", () => {
    const el: any = document.createElement("div");
    const not_found = () => {
      throw new DOMException("No active pointer", "NotFoundError");
    };
    el.setPointerCapture = vi.fn(not_found);
    el.releasePointerCapture = vi.fn(not_found);
    expect(capture_pointer(el, 0)).toBe(false);
    expect(() => release_pointer(el, 0)).not.toThrow();
  });

  it("does nothing without an element or without the API", () => {
    expect(capture_pointer(null, 1)).toBe(false);
    expect(capture_pointer(undefined, 1)).toBe(false);
    expect(() => release_pointer(null, 1)).not.toThrow();
    const bare: any = document.createElement("div");
    bare.setPointerCapture = undefined;
    bare.releasePointerCapture = undefined;
    expect(capture_pointer(bare, 1)).toBe(false);
    expect(() => release_pointer(bare, 1)).not.toThrow();
  });
});
