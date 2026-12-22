// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  AppStoreProvider,
  useAppState,
  useAppStore,
  useDemoReset,
  useDispatchNotice,
  useStoreRefresh,
} from "./react";
import { createDemoState } from "./seed";
import { createAppStore, createMemoryStorage } from "./store";

function setup() {
  const store = createAppStore({
    storage: createMemoryStorage(),
    storageKey: "t",
    createInitial: createDemoState,
  });
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(AppStoreProvider, { store, children });
  return { store, wrapper };
}

describe("React 훅", () => {
  it("Provider 밖에서 저장소를 찾으면 알아보기 쉬운 오류를 던진다", () => {
    expect(() => renderHook(() => useAppStore())).toThrow("AppStoreProvider 안에서만");
  });

  it("useAppState는 저장소가 바뀌면 새 상태로 다시 그린다", () => {
    const { store, wrapper } = setup();
    const { result } = renderHook(() => useAppState(), { wrapper });
    const before = result.current.settlements.length;
    const delivered = result.current.orders.find((order) => order.status === "delivered");
    if (!delivered) throw new Error("데모에 납품 완료 주문이 없음");
    act(() => {
      store.dispatch({
        type: "issueSettlement",
        storeId: delivered.storeId,
        orderIds: [delivered.id],
      });
    });
    expect(result.current.settlements).toHaveLength(before + 1);
  });

  it("useDispatchNotice: 성공하면 info, 실패하면 오류 문구, clear·fail로 직접 바꿀 수 있다", () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useDispatchNotice(), { wrapper });

    act(() => {
      result.current.run({ type: "markPaid", settlementId: "없음" }, "확인했습니다");
    });
    expect(result.current.notice).toEqual({ text: "정산서를 찾을 수 없습니다", tone: "error" });

    const order = result.current.store
      .getState()
      .orders.find((item) => item.status === "submitted");
    if (!order) throw new Error("데모에 접수 주문이 없음");
    act(() => {
      result.current.run({ type: "cancelOrder", orderId: order.id }, () => `${order.id} 취소`);
    });
    expect(result.current.notice).toEqual({ text: `${order.id} 취소`, tone: "info" });

    act(() => result.current.fail("직접 낸 오류"));
    expect(result.current.notice.tone).toBe("error");
    act(() => result.current.clear());
    expect(result.current.notice).toEqual({ text: "", tone: "info" });
  });

  it("useDemoReset: 확인을 받은 뒤에만 되돌리고, 되돌리면 안내를 남긴다", () => {
    const { store, wrapper } = setup();
    const seeded = store.getState().orders.length;
    const submitted = store.getState().orders.find((item) => item.status === "submitted");
    if (!submitted) throw new Error("데모에 접수 주문이 없음");
    store.dispatch({ type: "cancelOrder", orderId: submitted.id });
    const { result } = renderHook(() => useDemoReset(), { wrapper });

    act(() => result.current.ask());
    expect(result.current.confirming).toBe(true);
    act(() => result.current.cancel());
    expect(result.current).toMatchObject({ confirming: false, message: "" });
    expect(store.getState().orders.find((item) => item.id === submitted.id)?.status).toBe(
      "cancelled",
    );

    act(() => result.current.ask());
    act(() => result.current.reset());
    expect(result.current).toMatchObject({
      confirming: false,
      message: "데모 데이터를 처음 상태로 되돌렸습니다.",
    });
    expect(store.getState().orders).toHaveLength(seeded);
    expect(store.getState().orders.find((item) => item.id === submitted.id)?.status).toBe(
      "submitted",
    );
  });

  it("useStoreRefresh: 저장소를 다시 읽고 진행 중·끝남을 차례로 알린다", () => {
    vi.useFakeTimers();
    try {
      const { store, wrapper } = setup();
      const reload = vi.spyOn(store, "reload");
      const { result } = renderHook(() => useStoreRefresh(300), { wrapper });
      expect(result.current).toMatchObject({ refreshing: false, notice: { text: "" } });

      act(() => result.current.refresh());
      expect(reload).toHaveBeenCalledTimes(1);
      expect(result.current).toMatchObject({
        refreshing: true,
        notice: { text: "새로 고치는 중…", tone: "info" },
      });
      // 진행 중에 다시 불러도 한 번만 읽음
      act(() => result.current.refresh());
      expect(reload).toHaveBeenCalledTimes(1);

      act(() => vi.advanceTimersByTime(300));
      expect(result.current).toMatchObject({
        refreshing: false,
        notice: { text: "최신 데이터로 새로 고쳤습니다.", tone: "info" },
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("useStoreRefresh: 다시 읽다 실패하면 오류로 알리고 진행 표시를 거둔다", () => {
    vi.useFakeTimers();
    try {
      const { store, wrapper } = setup();
      vi.spyOn(store, "reload").mockImplementation(() => {
        throw new Error("읽기 실패");
      });
      const { result } = renderHook(() => useStoreRefresh(300), { wrapper });
      act(() => result.current.refresh());
      act(() => vi.advanceTimersByTime(300));
      expect(result.current).toMatchObject({
        refreshing: false,
        notice: { text: "새로 고치지 못했습니다. 다시 시도해 주세요.", tone: "error" },
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
