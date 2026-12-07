// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { createSharedStore, DEFAULT_ZERO_SERVER, startZeroSync } from "./app-store";
import { storageKeyFor } from "./store";
import { FALLBACK_MESSAGE } from "./sync";

afterEach(() => {
  document.body.innerHTML = "";
  window.localStorage.clear();
});

describe("createSharedStore", () => {
  it("데모 모드는 시드 데이터로 시작하고 브라우저 저장소의 데모 키에 저장한다", () => {
    const store = createSharedStore({ demo: true });
    expect(store.getState().orders.length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(storageKeyFor(true))).not.toBeNull();
    expect(store.syncInfo()).toEqual({ mode: "local", message: null });
  });

  it("데모가 꺼지면 카탈로그만 있는 빈 상태로 시작한다", () => {
    const store = createSharedStore({ demo: false });
    expect(store.getState().orders).toEqual([]);
    expect(store.getState().ingredients.length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(storageKeyFor(false))).not.toBeNull();
  });

  it("메모리 모드(네이티브)는 브라우저 저장소를 건드리지 않는다", () => {
    const store = createSharedStore({ demo: true, persist: "memory" });
    expect(store.getState().orders.length).toBeGreaterThan(0);
    expect(window.localStorage.length).toBe(0);
  });
});

describe("startZeroSync", () => {
  it("불러온 모듈에 서버 주소(없으면 기본값)를 넘기고, 연결에 실패하면 기본 모드 안내를 띄운다", async () => {
    const store = createSharedStore({ demo: true, persist: "memory" });
    const servers: string[] = [];
    let fail: (reason: Error) => void = () => undefined;
    const attempt = new Promise<never>((_, reject) => {
      fail = reject;
    });
    startZeroSync(store, () =>
      Promise.resolve({
        createZeroStore(_base, options) {
          servers.push(options.server);
          return attempt;
        },
      }),
    );
    await Promise.resolve();
    await Promise.resolve();
    expect(servers).toEqual([DEFAULT_ZERO_SERVER]);
    fail(new Error("refused"));
    await expect
      .poll(() => document.querySelector('[role="status"]')?.textContent)
      .toBe(FALLBACK_MESSAGE);
  });
});
