import { expect, type Page, test } from "@playwright/test";

import { expectNoAxeViolations } from "./helpers";

/**
 * 당겨서 새로 고침: 점주 모바일 앱과 피킹 태블릿 앱(둘 다 터치 기기). 실제 손가락처럼 터치를 보내 당기고,
 * 키보드·낭독기 사용자를 위한 "새로 고침" 버튼도 같은 일을 하는지 봅니다.
 */
test.use({ hasTouch: true, viewport: { width: 820, height: 1180 } });

const STORAGE_KEY = "e2e:demo:v1";
const DONE = "최신 데이터로 새로 고쳤습니다.";

/** 맨 위에서 아래로 끌어내림(브라우저의 터치 입력 경로 그대로) */
async function pullDown(page: Page, distance = 320, x = 410) {
  const cdp = await page.context().newCDPSession(page);
  const from = 420;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
  for (let step = 1; step <= 8; step += 1) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: from + (distance * step) / 8 }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

/** 같은 탭에서는 storage 이벤트가 오지 않으므로, 저장소만 바꿔 두면 새로 고쳐야 화면에 반영됨 */
async function removeOrder(page: Page, field: "status" | "storeId", value: string) {
  return page.evaluate(
    ({ key, field, value }) => {
      const state = JSON.parse(localStorage.getItem(key) ?? "{}");
      const index = state.orders.findIndex(
        (order: Record<string, string>) => order[field] === value,
      );
      const [removed] = state.orders.splice(index, 1);
      localStorage.setItem(key, JSON.stringify(state));
      return String(removed.id);
    },
    { key: STORAGE_KEY, field, value },
  );
}

test("피킹 태블릿: 대기열을 당기면 저장소를 다시 읽고 진행·완료를 알린다", async ({ page }) => {
  await page.goto("picking/");
  await expect(page.getByRole("heading", { level: 1, name: "Picking" })).toBeVisible();
  const orderId = await removeOrder(page, "status", "submitted");
  const start = page.getByRole("button", { name: `피킹 시작 · ${orderId}` });
  await expect(start).toBeVisible();

  await pullDown(page);
  await expect(page.locator("[data-pull-indicator='refreshing']")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: DONE })).toHaveCount(1);
  await expect(page.locator("[data-pull-indicator='idle']")).toHaveCount(1);
  await expect(start).toHaveCount(0);
  await expectNoAxeViolations(page);
});

test("피킹 태블릿: 조금만 당기면 새로 고치지 않고, 버튼으로도 새로 고친다", async ({ page }) => {
  await page.goto("picking/");
  await expect(page.getByRole("heading", { level: 1, name: "Picking" })).toBeVisible();
  const orderId = await removeOrder(page, "status", "submitted");
  const start = page.getByRole("button", { name: `피킹 시작 · ${orderId}` });

  await pullDown(page, 60);
  await expect(start).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: DONE })).toHaveCount(0);

  const button = page.getByRole("button", { name: "새로 고침" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: DONE })).toHaveCount(1);
  await expect(start).toHaveCount(0);
});

test.describe("점주 앱(모바일)", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("발주 내역을 당기면 저장소를 다시 읽고 진행·완료를 알린다", async ({ page }) => {
    await page.goto("owner/orders");
    await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
    const orderId = await removeOrder(page, "storeId", "seongsu");
    const order = page.getByRole("main").getByText(orderId);
    await expect(order.first()).toBeVisible();

    // 화면 가운데(본문 스크롤 영역)에서 당김
    await pullDown(page, 320, 180);
    await expect(page.locator("[data-pull-indicator='refreshing']")).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: DONE })).toBeVisible();
    await expect(order).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test("새로 고침 버튼(키보드)으로도 새로 고치고, 넣던 판매 예정 개수는 남는다", async ({
    page,
  }) => {
    await page.goto("owner/");
    const kimchi = page.getByRole("textbox", { name: "김치찌개 판매 예정 개수" });
    await kimchi.fill("77");

    const button = page.getByRole("button", { name: "새로 고침" });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: DONE })).toBeVisible();
    await expect(kimchi).toHaveValue("77");
    const box = await button.boundingBox();
    expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
  });
});
