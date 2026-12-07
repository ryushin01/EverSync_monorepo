import { createDemoState } from "./seed";
import { createEmptyState } from "./state";
import { createAppStore, createBrowserStore, createMemoryStorage, storageKeyFor } from "./store";
import type { AppStore } from "./store";
import {
  bindSyncStatus,
  type ClosableStore,
  createSwitchableStore,
  type SwitchableStore,
} from "./sync";

export interface SharedStoreOptions {
  // 데모면 시드 데이터로, 아니면 카탈로그만 있는 빈 상태로 시작
  demo: boolean;
  // 네이티브(점주 앱)는 브라우저 저장소가 없어 메모리에만 둠
  persist?: "browser" | "memory";
}

/** 세 앱이 함께 쓰는 저장소(Zero 연결 모드로 바꿀 수 있게 감쌈) */
export function createSharedStore({
  demo,
  persist = "browser",
}: SharedStoreOptions): SwitchableStore {
  const options = {
    storageKey: storageKeyFor(demo),
    // 시드는 오늘 날짜를 받아 만들고, 빈 상태는 날짜가 필요 없음
    createInitial: demo ? createDemoState : () => createEmptyState(),
  };
  const base =
    persist === "browser"
      ? createBrowserStore(options)
      : createAppStore({ ...options, storage: createMemoryStorage() });
  return createSwitchableStore(base);
}

interface ZeroModule {
  createZeroStore(base: AppStore, options: { server: string }): Promise<ClosableStore>;
}

export const DEFAULT_ZERO_SERVER = "http://localhost:4848";

/** Zero 연결 모드를 켬. 연결에 실패하면 기본 모드로 남고 상태 안내가 바뀜 */
export function startZeroSync(
  store: SwitchableStore,
  load: () => Promise<ZeroModule>,
  server: string = DEFAULT_ZERO_SERVER,
): void {
  // 동적 import로 받아 Zero 모드가 꺼진 번들에는 Zero 코드가 들어가지 않음
  void store.connect((base) => load().then((zero) => zero.createZeroStore(base, { server })));
  bindSyncStatus(store);
}
