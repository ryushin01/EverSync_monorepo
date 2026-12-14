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
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

/** 데모 데이터 초기화: 한 번 더 확인받고, 되돌린 뒤 안내 문구를 남김(웹 배너·점주 앱 공용) */
export function useDemoReset() {
  const store = useAppStore();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  return {
    confirming,
    message,
    // 다시 물을 때는 지난 안내를 지워 낭독기가 같은 문구를 다시 읽게 함
    ask: () => {
      setMessage("");
      setConfirming(true);
    },
    cancel: () => setConfirming(false),
    reset: () => {
      store.reset();
      setConfirming(false);
      setMessage("데모 데이터를 처음 상태로 되돌렸습니다.");
    },
  };
}

export type NoticeTone = "info" | "error";

export interface Notice {
  text: string;
  tone: NoticeTone;
}

const EMPTY_NOTICE: Notice = { text: "", tone: "info" };

export function useDispatchNotice() {
  const store = useAppStore();
  const [notice, setNotice] = useState<Notice>(EMPTY_NOTICE);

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
  /** 저장소를 바꾸지 않는 일(파일 내려받기 등)이 끝났음을 알림 */
  const done = (text: string) => setNotice({ text, tone: "info" });

  return { notice, run, clear, fail, done, store };
}
