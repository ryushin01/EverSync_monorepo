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
  base: appBase("picking"),
  plugins: [
    react({ jsxImportSource: "@emotion/react" }),
    eversyncBrand("picking"),
    eversyncSecurityMeta(),
    // 첫 화면 글꼴(영문·숫자 Fjalla One·강조 이탤릭)을 미리 받아 글꼴 교체로 LCP가 밀리지 않게 함
    eversyncFontPreload([
      "fjalla-one-latin-400-normal",
      "KBO-Dia-Gothic_medium",
      "pt-serif-latin-400-italic",
    ]),
  ],
  define: siteBaseDefine(),
  server: { port: 4202, strictPort: true },
  preview: { port: 4202, strictPort: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/shared/lib/test-setup.ts"],
    // 커버리지 기준선(도입 때 잰 값, vitest.coverage.ts)
    coverage: coverage({ statements: 80, branches: 73, functions: 75, lines: 81 }),
  },
});
