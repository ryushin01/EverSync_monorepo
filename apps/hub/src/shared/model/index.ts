import { createSharedStore } from "@eversync/data";

import { DEMO } from "../config";

export const appStore = createSharedStore({ demo: DEMO });
