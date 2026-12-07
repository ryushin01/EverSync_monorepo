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

  return { notice, run, clear, fail, store };
}
