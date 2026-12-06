import "@eversync/ui/fonts-admin.css";

import { AppStoreProvider } from "@eversync/data/react";
import { GlobalStyles } from "@eversync/ui";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { deferKoreanFont } from "../shared/lib/defer-font";
import { appStore } from "../shared/model";
import { router } from "./router";

// 한글 글꼴(1.3MB)은 첫 화면이 안정된 뒤 받음
deferKoreanFont();

const root = document.getElementById("root");
if (!root) throw new Error("#root가 없습니다");

createRoot(root).render(
  <StrictMode>
    <AppStoreProvider store={appStore}>
      <GlobalStyles />
      <RouterProvider router={router} />
    </AppStoreProvider>
  </StrictMode>,
);
