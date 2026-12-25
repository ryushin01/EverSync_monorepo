// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { createDemoState } from "./seed";
import { createStorageStatus, UNSAVED_MESSAGE } from "./storage-status";
import { createAppStore, createBrowserStore, createMemoryStorage } from "./store";
import { bindSyncStatus, CONNECTED_MESSAGE, createSwitchableStore, FALLBACK_MESSAGE } from "./sync";

const makeBase = () =>
  createAppStore({
    storage: createMemoryStorage(),
    storageKey: "t",
    createInitial: createDemoState,
  });

afterEach(() => {
  document.body.innerHTML = "";
  window.localStorage.clear();
});

describe("bindSyncStatus", () => {
  it("기본 모드에서는 아무것도 그리지 않는다", () => {
    const store = createSwitchableStore(makeBase());
    bindSyncStatus(store);
    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it("연결하지 못하면 role=status로 안내하고, 연결되면 같은 영역의 문구를 바꾼다", async () => {
    const store = createSwitchableStore(makeBase());
    const off = bindSyncStatus(store);
    await store.connect(() => Promise.reject(new Error("refused")), 20);
    const status = document.querySelector<HTMLElement>('[role="status"]');
    expect(status?.textContent).toBe(FALLBACK_MESSAGE);
    expect(status?.dataset["mode"]).toBe("local");

    await store.connect(() => Promise.resolve(makeBase()), 20);
    expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(status?.textContent).toBe(CONNECTED_MESSAGE);
    expect(status?.dataset["mode"]).toBe("zero");
    off();
  });
});

describe("createBrowserStore", () => {
  const options = { storageKey: "e2e:test", createInitial: createDemoState };

  it("localStorage에 저장하고, 다른 탭이 같은 키를 바꾸면 다시 읽는다", () => {
    const store = createBrowserStore(options);
    expect(window.localStorage.getItem("e2e:test")).not.toBeNull();
    const other = createBrowserStore(options);
    const submitted = other.getState().orders.find((order) => order.status === "submitted");
    other.dispatch({ type: "cancelOrder", orderId: submitted?.id ?? "" });

    let notified = 0;
    store.subscribe(() => (notified += 1));
    window.dispatchEvent(new StorageEvent("storage", { key: "다른 키" }));
    expect(notified).toBe(0);
    window.dispatchEvent(new StorageEvent("storage", { key: "e2e:test" }));
    expect(notified).toBe(1);
    expect(store.getState().orders.find((o) => o.id === submitted?.id)?.status).toBe("cancelled");
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(notified).toBe(2);
  });

  it("localStorage를 쓸 수 없으면 메모리에 둔다", () => {
    const original = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("blocked");
      },
    });
    try {
      const store = createBrowserStore(options);
      expect(store.getState().orders.length).toBeGreaterThan(0);
    } finally {
      if (original) Object.defineProperty(window, "localStorage", original);
    }
  });
});

describe("저장 실패 안내", () => {
  const firstSubmitted = (store: ReturnType<typeof makeBase>) =>
    store.getState().orders.find((order) => order.status === "submitted")?.id ?? "";

  it("저장 공간이 가득 차면 role=status로 알리고, 다시 저장되면 지운다", () => {
    let full = false;
    const memory = createMemoryStorage();
    const store = createAppStore({
      storage: {
        ...memory,
        setItem: (key, value) => {
          if (full) throw new DOMException("가득 참", "QuotaExceededError");
          memory.setItem(key, value);
        },
      },
      storageKey: "t",
      createInitial: createDemoState,
      onPersist: createStorageStatus(),
    });
    expect(document.querySelector("[data-storage-status]")).toBeNull();

    full = true;
    // 화면은 계속 동작하므로 결과는 성공이지만, 저장되지 않았음을 알려야 함
    expect(store.dispatch({ type: "cancelOrder", orderId: firstSubmitted(store) }).ok).toBe(true);
    const status = document.querySelector<HTMLElement>("[data-storage-status]");
    expect(status?.getAttribute("role")).toBe("status");
    expect(status?.textContent).toBe(UNSAVED_MESSAGE);

    full = false;
    store.reset();
    expect(document.querySelector("[data-storage-status]")).toBeNull();
  });

  it("localStorage를 쓸 수 없어 메모리에만 두면 처음부터 알린다", () => {
    const original = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new DOMException("막힘", "SecurityError");
      },
    });
    try {
      const store = createBrowserStore({
        storageKey: "t",
        createInitial: createDemoState,
        onPersist: createStorageStatus(),
      });
      store.dispatch({ type: "cancelOrder", orderId: firstSubmitted(store) });
      expect(document.querySelectorAll("[data-storage-status]")).toHaveLength(1);
    } finally {
      if (original) Object.defineProperty(window, "localStorage", original);
    }
  });
});
