import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { formatTable } from "./coverage-summary.mjs";

const metric = (covered, total) => ({ covered, total, skipped: 0, pct: 0 });

test("프로젝트별 커버리지와 전체 합계를 표로 만든다", () => {
  const table = formatTable([
    {
      name: "libs/domain",
      summary: {
        statements: metric(9, 10),
        branches: metric(1, 2),
        functions: metric(0, 0),
        lines: metric(3, 4),
      },
    },
    {
      name: "apps/admin",
      summary: {
        statements: metric(1, 10),
        branches: metric(1, 2),
        functions: metric(1, 1),
        lines: metric(1, 4),
      },
    },
  ]);
  assert.match(table, /\| libs\/domain \| 90\.0% \| 50\.0% \| - \| 75\.0% \|/);
  assert.match(
    table,
    /\| \*\*전체\*\* \| \*\*50\.0%\*\* \| \*\*50\.0%\*\* \| \*\*100\.0%\*\* \| \*\*50\.0%\*\* \|/,
  );
});

// 커버리지 파일이 없는 빈 저장소 모양(스크립트 위치로 루트를 정함)에서 스크립트를 실행한다.
const runWithoutCoverage = (env) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "coverage-summary-")));
  mkdirSync(join(dir, "scripts"));
  const script = join(dir, "scripts", "coverage-summary.mjs");
  copyFileSync(new URL("./coverage-summary.mjs", import.meta.url), script);
  return spawnSync(process.execPath, [script], {
    encoding: "utf8",
    env: { PATH: process.env.PATH, ...env },
  });
};

test("CI에서 영향받는 프로젝트가 없어 커버리지 파일이 없으면 안내만 하고 성공한다", () => {
  const result = runWithoutCoverage({ GITHUB_ACTIONS: "true" });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /영향받는 프로젝트가 없어/);
});

test("로컬에서 커버리지 파일이 없으면 테스트를 먼저 돌리라며 실패한다", () => {
  const result = runWithoutCoverage({});
  assert.equal(result.status, 1);
  assert.match(result.stderr, /pnpm test/);
});
