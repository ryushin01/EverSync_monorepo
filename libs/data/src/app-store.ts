import { createDemoState } from "./seed";
import { createEmptyState } from "./state";
import { createStorageStatus } from "./storage-status";
import { createAppStore, createBrowserStore, createMemoryStorage, storageKeyFor } from "./store";
import type { AppStore } from "./store";
import {
  bindSyncStatus,
  type ClosableStore,
  createSwitchableStore,
  type SwitchableStore,
} from "./sync";

export interface SharedStoreOptions {
  demo: boolean;
  persist?: "browser" | "memory";
}

export function createSharedStore({
  demo,
  persist = "browser",
}: SharedStoreOptions): SwitchableStore {
  const options = {
    storageKey: storageKeyFor(demo),
    createInitial: demo ? createDemoState : () => createEmptyState(),
  };
  const base =
    persist === "browser"
      ? // 저장 실패(공간 초과·사생활 보호 모드)를 성공처럼 보이지 않게 화면에 알림
        createBrowserStore({ ...options, onPersist: createStorageStatus() })
      : createAppStore({ ...options, storage: createMemoryStorage() });
  return createSwitchableStore(base);
}

interface ZeroModule {
  createZeroStore(base: AppStore, options: { server: string }): Promise<ClosableStore>;
}

export const DEFAULT_ZERO_SERVER = "http://localhost:4848";

export function startZeroSync(
  store: SwitchableStore,
  load: () => Promise<ZeroModule>,
  server: string = DEFAULT_ZERO_SERVER,
): void {
  void store.connect((base) => load().then((zero) => zero.createZeroStore(base, { server })));
  bindSyncStatus(store);
}
