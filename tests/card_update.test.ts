/** Another build of the card on the server: found, offered, loaded. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CHECK_INTERVAL_MS,
  CHECK_MIN_MS,
  CardUpdateWatcher,
  next_url,
  read_build,
  refresh_caches,
  server_build,
  watch_card_update,
} from "../src/utils/card_update";

const URL_ = "http://ha.local/hacsfiles/ha-reef-card/ha-reef-card.js?hacstag=1";
const MINE = "0123456789abcdef";
const THEIRS = "fedcba9876543210";
const tail = (build: string) =>
  `});\n//# sourceMappingURL=x.map\n/* ha-reef-card build:${build} version:v3.2.0 */\n`;

let answer: () => any;
let fetched: any;
const button = () => document.querySelector("reef-card-update") as any;
const settle = async () => {
  for (let i = 0; i < 8; i++) await Promise.resolve();
};
const part = (text: string) => ({ status: 206, text: async () => text });

beforeEach(() => {
  vi.useFakeTimers();
  answer = () => part(tail(THEIRS));
  fetched = vi.fn(async (_url: string, _init?: any) => answer());
  vi.stubGlobal("fetch", fetched);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("the build on the server", () => {
  it("is read at the end of the file, past every cache", async () => {
    expect(await server_build(URL_)).toEqual({
      build: THEIRS,
      version: "v3.2.0",
    });
    const [url, init] = fetched.mock.calls[0];
    expect(url).toMatch(/hacstag=1&check=\d+$/);
    expect(init).toMatchObject({
      headers: { Range: "bytes=-300" },
      cache: "no-store",
    });
    expect(read_build("an older bundle")).toBeNull();
  });

  it("is unknown when the server is gone or answers an error", async () => {
    answer = () => ({ status: 404 });
    expect(await server_build(URL_)).toBeNull();
    answer = () => {
      throw new Error("offline");
    };
    expect(await server_build(URL_)).toBeNull();
  });
});

describe("CardUpdateWatcher", () => {
  it("offers the new build once, until every card has left", async () => {
    const watcher = new CardUpdateWatcher(URL_, MINE);
    watcher.add();
    watcher.add();
    await settle();
    expect(fetched).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll("reef-card-update")).toHaveLength(1);
    await button().updateComplete;
    expect(button().shadowRoot.textContent).toContain("v3.2.0");
    watcher.remove();
    expect(button()).not.toBeNull();
    watcher.remove();
    expect(button()).toBeNull();
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS * 2);
    expect(fetched).toHaveBeenCalledTimes(1);
    // Back on a dashboard with a card: offered at once, without asking
    watcher.add();
    expect(button()).not.toBeNull();
    watcher.remove();
  });

  it("looks again every few minutes and when the page is shown", async () => {
    answer = () => part(tail(MINE));
    const watcher = new CardUpdateWatcher(URL_, MINE);
    watcher.add();
    await settle();
    expect(button()).toBeNull();
    document.dispatchEvent(new Event("visibilitychange"));
    expect(fetched).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(CHECK_MIN_MS);
    document.dispatchEvent(new Event("visibilitychange"));
    await settle();
    expect(fetched).toHaveBeenCalledTimes(2);
    // Nobody is looking: nothing is asked
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(fetched).toHaveBeenCalledTimes(2);
    hidden.mockRestore();
    answer = () => part(tail(THEIRS));
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(button()).not.toBeNull();
    // The file is being copied: what was found stays
    answer = () => part("half a file");
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(button()).not.toBeNull();
    // Back to the build running: nothing to offer
    answer = () => part(tail(MINE));
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(button()).toBeNull();
    watcher.remove();
  });

  it("does not come back on a build put off", async () => {
    const watcher = new CardUpdateWatcher(URL_, MINE);
    watcher.add();
    await settle();
    await button().updateComplete;
    button().shadowRoot.querySelector(".later").click();
    expect(button()).toBeNull();
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(button()).toBeNull();
    // A later one is offered
    answer = () => part(tail("aaaaaaaaaaaaaaaa"));
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(button()).not.toBeNull();
    watcher.remove();
    watcher.found = null;
    watcher.dismiss();
  });

  it("gives up on a server that would send the whole file", async () => {
    const cancel = vi.fn();
    answer = () => ({ status: 200, body: { cancel } });
    const watcher = new CardUpdateWatcher(URL_, MINE);
    watcher.add();
    await settle();
    expect(cancel).toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(CHECK_INTERVAL_MS * 3);
    expect(fetched).toHaveBeenCalledTimes(1);
    watcher.remove();
  });

  it("does nothing out of a build, or of a server", async () => {
    for (const watcher of [
      new CardUpdateWatcher(URL_),
      new CardUpdateWatcher("file:///x.js", MINE),
    ]) {
      watcher.add();
      watcher.remove();
    }
    expect(fetched).not.toHaveBeenCalled();
  });

  it("reloads on the address of the dashboard resource", async () => {
    const reload = vi.fn();
    const home: any = document.createElement("div");
    vi.spyOn(document, "querySelector").mockImplementation((sel: string) =>
      sel === "home-assistant" ? home : null,
    );
    home.hass = {
      callWS: async () => [
        { url: "/hacsfiles/other/other.js" },
        { url: "/hacsfiles/ha-reef-card/ha-reef-card.js?hacstag=2" },
      ],
    };
    const watcher = new CardUpdateWatcher(URL_, MINE, reload);
    watcher.add();
    await settle();
    vi.mocked(document.querySelector).mockRestore();
    const element = button();
    await element.updateComplete;
    vi.spyOn(document, "querySelector").mockReturnValue(home);
    answer = () => ({ arrayBuffer: async () => new ArrayBuffer(0) });
    element.shadowRoot.querySelector(".reload").click();
    await element.updateComplete;
    expect(element.shadowRoot.querySelector(".later")).toBeNull();
    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
    expect(fetched).toHaveBeenLastCalledWith(
      "http://ha.local/hacsfiles/ha-reef-card/ha-reef-card.js?hacstag=2",
      { cache: "reload" },
    );
    vi.mocked(document.querySelector).mockRestore();
    watcher.remove();
    // A button left without its watcher does nothing
    element.watcher = null;
    await element._reload();
    element._busy = false;
    document.body.appendChild(element);
    await element.updateComplete;
    element.shadowRoot.querySelector(".later").click();
  });
});

describe("loading the new build", () => {
  it("keeps the address of the card without a matching resource", async () => {
    expect(await next_url(undefined, URL_)).toBe(URL_);
    expect(await next_url({ callWS: async () => [] }, URL_)).toBe(URL_);
  });

  it("drops the copies of the service worker", async () => {
    const drop = vi.fn();
    vi.stubGlobal("caches", {
      keys: async () => ["file-cache"],
      open: async () => ({ delete: drop }),
    });
    answer = () => ({ arrayBuffer: async () => new ArrayBuffer(0) });
    await refresh_caches(URL_);
    expect(drop).toHaveBeenCalledWith(URL_);
    answer = () => {
      throw new Error("offline");
    };
    await expect(refresh_caches(URL_)).resolves.toBeUndefined();
  });
});

describe("watch_card_update", () => {
  it("follows the life of a card", () => {
    const on: any = { add: vi.fn(), remove: vi.fn() };
    const host: any = { addController: vi.fn() };
    const controller = watch_card_update(host, on);
    expect(host.addController).toHaveBeenCalledWith(controller);
    controller.hostConnected!();
    expect(on.add).toHaveBeenCalled();
    controller.hostDisconnected!();
    expect(on.remove).toHaveBeenCalled();
  });

  it("is set on every card", async () => {
    await import("../src/index");
    for (const tag of [
      "reef-card",
      "reef-aquarium-card",
      "reef-alarms-card",
      "reef-parameters-card",
    ])
      expect(
        (document.createElement(tag) as any).card_update,
        tag,
      ).toBeTruthy();
  });
});
