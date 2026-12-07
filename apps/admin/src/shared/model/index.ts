import { createSharedStore, startZeroSync } from "@eversync/data";

import { DEMO } from "../config";

export const appStore = createSharedStore({ demo: DEMO });

if (import.meta.env.VITE_SYNC === "zero") {
  startZeroSync(appStore, () => import("@eversync/sync-zero"), import.meta.env.VITE_ZERO_SERVER);
}
