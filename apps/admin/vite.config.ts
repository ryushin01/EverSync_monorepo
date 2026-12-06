import {
  appBase,
  eversyncBrand,
  eversyncFontPreload,
  eversyncSecurityMeta,
  siteBaseDefine,
} from "@eversync/ui/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { coverage } from "../../vitest.coverage.ts";

export default defineConfig({
  base: appBase("admin"),
  plugins: [
    react({ jsxImportSource: "@emotion/react" }),
    eversyncBrand("admin"),
    eversyncSecurityMeta(),
    // 첫 화면 글꼴(영문·숫자 Roboto Condensed 400·600)을 미리 받아 글꼴 교체로 LCP가 밀리지 않게 함
    eversyncFontPreload(["roboto-condensed-latin-400-normal", "roboto-condensed-latin-600-normal"]),
  ],
  define: siteBaseDefine(),
  server: { port: 4203, strictPort: true },
  preview: { port: 4203, strictPort: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/shared/lib/test-setup.ts"],
    // 커버리지 기준선(도입 때 잰 값, vitest.coverage.ts)
    coverage: coverage({ statements: 89, branches: 60, functions: 91, lines: 89 }),
  },
});
