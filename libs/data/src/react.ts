import {
  createContext,
  createElement,
  type ReactNode,
  use,
  useState,
  useSyncExternalStore,
} from "react";

import type { Action } from "./reducer";
import type { AppState } from "./state";
import type { AppStore, DispatchResult } from "./store";

const StoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({ store, children }: { store: AppStore; children: ReactNode }) {
  return createElement(StoreContext, { value: store }, children);
}

export function useAppStore(): AppStore {
  const store = use(StoreContext);
  if (!store) throw new Error("AppStoreProvider 안에서만 쓸 수 있습니다");
  return store;
}

export function useAppState(): AppState {
  const store = useAppStore();
  // 서버 스냅샷도 같은 값을 줘 SSR 없이도 경고가 나지 않게 함
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

export type NoticeTone = "info" | "error";

export interface Notice {
  text: string;
  tone: NoticeTone;
}

// 안내가 없을 때 같은 객체를 재사용해 불필요한 리렌더링을 막음
const EMPTY_NOTICE: Notice = { text: "", tone: "info" };

/** dispatch한 뒤 성공·실패 안내 문구를 상태로 들고 있는 훅(화면에서는 role="status"·"alert"로 보여 줌) */
export function useDispatchNotice() {
  const store = useAppStore();
  const [notice, setNotice] = useState<Notice>(EMPTY_NOTICE);

  // done은 성공 문구이며, 결과에 따라 달라지면 함수로 넘겨 성공했을 때만 계산함
  const run = (action: Action, done: string | (() => string)): DispatchResult => {
    const result = store.dispatch(action);
    setNotice(
      result.ok
        ? { text: typeof done === "function" ? done() : done, tone: "info" }
        : { text: result.message, tone: "error" },
    );
    return result;
  };

  const clear = () => setNotice(EMPTY_NOTICE);
  const fail = (text: string) => setNotice({ text, tone: "error" });

  return { notice, run, clear, fail, store };
}
