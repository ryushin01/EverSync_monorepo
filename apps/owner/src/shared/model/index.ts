import { createSharedStore, startZeroSync } from "@eversync/data";
import { DEMO_STORE_ID } from "@eversync/domain";
import { Platform } from "react-native";

import { DEMO } from "../config";

export const appStore = createSharedStore({
  demo: DEMO,
  persist: Platform.OS === "web" ? "browser" : "memory",
});

if (Platform.OS === "web" && import.meta.env.VITE_SYNC === "zero") {
  startZeroSync(appStore, () => import("@eversync/sync-zero"), import.meta.env.VITE_ZERO_SERVER);
}

export const STORE_ID = DEMO_STORE_ID;
