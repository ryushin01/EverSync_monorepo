import {
  createContext,
  createElement,
  type ReactNode,
  use,
  useEffect,
  useRef,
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

/** 진행 표시가 눈에 보이도록 새로 고침 표시를 유지하는 최소 시간 */
export const REFRESH_MIN_MS = 500;

/** 당겨서 새로 고침·새로 고침 버튼 공용: 저장소를 다시 읽고 진행·결과 안내를 남김(웹·점주 앱 공용) */
export function useStoreRefresh(minMs: number = REFRESH_MIN_MS) {
  const store = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<Notice>(EMPTY_NOTICE);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 화면을 떠난 뒤 남은 타이머가 상태를 바꾸지 않게 정리
  useEffect(() => () => clearTimeout(timer.current), []);

  const refresh = () => {
    // 진행 중에 다시 당기거나 눌러도 한 번만 처리
    if (refreshing) return;
    setRefreshing(true);
    setNotice({ text: "새로 고치는 중…", tone: "info" });
    let result: Notice = { text: "최신 데이터로 새로 고쳤습니다.", tone: "info" };
    try {
      // 서버가 없으므로 브라우저 저장소(네이티브는 메모리)를 다시 읽음. 오프라인에서도 같음
      store.reload();
    } catch {
      result = { text: "새로 고치지 못했습니다. 다시 시도해 주세요.", tone: "error" };
    }
    timer.current = setTimeout(() => {
      setRefreshing(false);
      setNotice(result);
    }, minMs);
  };

  return { refreshing, notice, refresh };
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
