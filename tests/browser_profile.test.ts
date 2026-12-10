import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AUTO_KEY,
  BROWSER_MOD_KEY,
  ID_KEY,
  browser_id,
  clean_id,
  config_for_browser,
  id_matches,
  merge_options,
  overrides_for,
} from "../src/utils/browser_profile";

/** A localStorage of a test. */
function store(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    m,
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("id of the browser", () => {
  it("takes the id of the address and keeps it", () => {
    const s = store();
    expect(browser_id({ storage: s, search: "?browser_id=wall-1" })).toBe(
      "wall-1",
    );
    expect(s.m.get(ID_KEY)).toBe("wall-1");
    expect(browser_id({ storage: s, search: "" })).toBe("wall-1");
  });

  it("prefers the chosen id, then browser_mod, then one made up", () => {
    expect(
      browser_id({
        storage: store({ [ID_KEY]: "pc", [BROWSER_MOD_KEY]: '"mod"' }),
        search: "",
      }),
    ).toBe("pc");
    expect(
      browser_id({
        storage: store({ [BROWSER_MOD_KEY]: '"mod"' }),
        search: "",
      }),
    ).toBe("mod");
    expect(
      browser_id({ storage: store({ [BROWSER_MOD_KEY]: "old" }), search: "" }),
    ).toBe("old");
    // a JSON value that is not a string is no id
    const odd = store({ [BROWSER_MOD_KEY]: "42" });
    expect(browser_id({ storage: odd, search: "" })).toMatch(/^browser-/);
    const s = store();
    const id = browser_id({ storage: s, search: "" });
    expect(s.m.get(AUTO_KEY)).toBe(id);
    expect(browser_id({ storage: s, search: "" })).toBe(id);
  });

  it("works without storage, and with the page's own", () => {
    expect(browser_id({ storage: null, search: "?browser_id=x" })).toBe("x");
    expect(browser_id({ storage: null, search: "" })).toMatch(/^browser-/);
    const refusing = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => undefined,
    };
    expect(browser_id({ storage: refusing, search: "?browser_id=y" })).toBe(
      "y",
    );
    expect(browser_id({ storage: refusing, search: "" })).toMatch(/^browser-/);
    localStorage.setItem(ID_KEY, "page");
    expect(browser_id()).toBe("page");
    vi.stubGlobal("localStorage", undefined);
    expect(browser_id({ search: "" })).toMatch(/^browser-/);
  });

  it("keeps ids simple", () => {
    expect(clean_id(" a.b_c-1 ")).toBe("a.b_c-1");
    expect(clean_id("a b")).toBe("");
    expect(clean_id(undefined)).toBe("");
    expect(clean_id("x".repeat(65))).toBe("");
  });
});

describe("overrides of a browser", () => {
  it("matches ids and patterns", () => {
    expect(id_matches("Wall", "wall")).toBe(true);
    expect(id_matches("wall-*", "wall-1")).toBe(true);
    expect(id_matches("w.ll", "wall")).toBe(false);
    expect(id_matches("", "wall")).toBe(false);
    expect(id_matches(undefined as any, "wall")).toBe(false);
  });

  it("lays the broad patterns first, the exact id last", () => {
    const browsers = {
      "wall-1": { render: "light", deep: { b: 2 } },
      "*": { render: "static", deep: { a: 1 }, browsers: {} },
      "wall-*": { show_fps: true },
      other: { render: "full" },
      bad: "no",
    };
    const { keys, overrides } = overrides_for(browsers, "wall-1");
    expect(keys).toEqual(["*", "wall-*", "wall-1"]);
    expect(overrides).toEqual({
      render: "light",
      show_fps: true,
      deep: { a: 1, b: 2 },
    });
    expect(overrides_for(null, "x")).toEqual({ keys: [], overrides: {} });
    expect(overrides_for(browsers, "")).toEqual({ keys: [], overrides: {} });
  });

  it("gives the configuration of this browser, the given one unchanged", () => {
    const config = {
      render: "full",
      browsers: { wall: { render: "light" } },
    };
    const out = config_for_browser(config, "wall");
    expect(out).toMatchObject({
      render: "light",
      browser: { id: "wall", keys: ["wall"] },
    });
    expect(out.browsers).toBe(config.browsers);
    expect(config.render).toBe("full");
    expect(config_for_browser(config, "pc")).toBe(config);
    const plain = { render: "full" };
    expect(config_for_browser(plain, "wall")).toBe(plain);
    expect(config_for_browser(null as any, "wall")).toBe(null);
    localStorage.setItem(ID_KEY, "wall");
    expect(config_for_browser(config).render).toBe("light");
    expect(
      merge_options({ a: { b: 1 }, l: [1] }, { a: { c: 2 }, l: [2] }),
    ).toEqual({ a: { b: 1, c: 2 }, l: [2] });
  });
});
