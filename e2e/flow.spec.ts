import { expect, test } from "@playwright/test";

/** 핵심 흐름: 점주 발주 → 창고 피킹·출고 → 점주 납품 검수 → 유통사 정산·입금. 한 브라우저 저장소를 함께 씀 */
test("발주에서 정산까지 세 화면 축을 잇는다", async ({ page }) => {
  await page.goto("");
  await page.getByRole("link", { name: "점주로 둘러보기" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Order" })).toBeVisible();

  const kimchi = page.getByRole("textbox", { name: "김치찌개 판매 예정 개수" });
  await kimchi.fill("60");
  await expect(kimchi).toHaveValue("60");
  await page.getByRole("button", { name: "발주 넣기" }).click();
  const placed = page.getByText(/발주 (PO-\d{4}-\d{3})를 넣었습니다/);
  await expect(placed).toBeVisible();
  const orderId = /PO-\d{4}-\d{3}/.exec((await placed.textContent()) ?? "")?.[0];
  expect(orderId).toBeTruthy();

  // 창고: 새 발주로 피킹 시작 → 모두 담고 → 완료 → 출고
  await page.goto("picking/");
  await page.getByRole("button", { name: `피킹 시작 · ${orderId}` }).click();
  await expect(page.getByRole("heading", { level: 1, name: "한끼 성수점" })).toBeVisible();
  const fillAll = page.getByRole("button", { name: /다 담음/, pressed: false });
  while ((await fillAll.count()) > 0) await fillAll.first().click();
  await page.getByRole("button", { name: "피킹 완료" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("피킹을 마쳤습니다");
  await page.getByRole("button", { name: "출고 처리" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("출고했습니다");

  // 점주: 검수해서 받기 → 재고에 들어감
  await page.goto("owner/orders");
  await page.getByRole("button", { name: `${orderId} 납품 받기(검수)` }).click();
  await expect(page.getByText(`${orderId} 납품을 받았습니다`)).toBeVisible();

  // 유통사: 성수점 정산서 발행 → 입금 확인
  await page.goto("admin/settlements");
  const card = page.getByRole("article", { name: "한끼 성수점" });
  await expect(card.getByRole("link", { name: orderId ?? "" })).toBeVisible();
  await card.getByRole("button", { name: /정산서 발행/ }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText(
    "한끼 성수점 정산서를 발행했습니다",
  );
  await page
    .getByRole("button", { name: /입금 확인/ })
    .first()
    .click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("입금을 확인했습니다");

  // 발행한 정산서를 CSV로 내려받음(서버 없이 브라우저가 파일을 만듦, CSP에 막히지 않아야 함)
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "CSV 내려받기" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^eversync-settlements-\d{4}-\d{2}-\d{2}\.csv$/);
  await expect(page.getByRole("main").getByRole("status")).toContainText(
    "CSV 파일로 내려받았습니다",
  );

  await page.goto(`admin/order?id=${orderId}`);
  await expect(page.getByRole("main").getByText("정산 완료").first()).toBeVisible();
});

test("다른 탭에서 바꾼 데이터가 바로 반영된다", async ({ context }) => {
  const admin = await context.newPage();
  await admin.goto("admin/");
  await expect(admin.getByRole("region", { name: /발주 접수 1/ })).toBeVisible();
  const owner = await context.newPage();
  await owner.goto("owner/");
  await owner.getByRole("button", { name: "발주 넣기" }).click();
  await expect(admin.getByRole("region", { name: /발주 접수 2/ })).toBeVisible();
});

test("데이터 초기화로 처음 상태로 돌아간다", async ({ page }) => {
  await page.goto("picking/");
  await page
    .getByRole("button", { name: /피킹 시작/ })
    .first()
    .click();
  await page.goto("picking/");
  await expect(page.getByRole("region", { name: /접수된 발주 0/ })).toBeVisible();
  await page.getByRole("button", { name: "데이터 초기화" }).click();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await expect(page.getByRole("region", { name: /접수된 발주 1/ })).toBeVisible();
});

test("브라우저 저장소에 쓰지 못하면 저장되지 않았다고 알린다", async ({ page }) => {
  // 저장 공간이 가득 찬 브라우저를 흉내 냄(쓰기만 실패)
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("가득 참", "QuotaExceededError");
    };
  });
  await page.goto("owner/");
  await page.getByRole("button", { name: "발주 넣기" }).click();
  await expect(page.getByRole("status").filter({ hasText: "저장하지 못했습니다" })).toHaveText(
    "이 브라우저에 저장하지 못했습니다. 새로 고치면 바뀐 내용이 사라집니다.",
  );
});

test("셀렉트 화살표는 오른쪽 테두리에서 글자 여백만큼 떨어져 있다", async ({ page }) => {
  for (const path of ["admin/orders", "admin/inventory"]) {
    await page.goto(path);
    const select = page.getByRole("combobox").first();
    // 네이티브 화살표를 끄고, 오른쪽 9px 자리의 그림과 긴 글이 겹치지 않을 안쪽 여백을 둔다
    await expect(select).toHaveCSS("appearance", "none");
    await expect(select).toHaveCSS("background-position", "calc(100% - 9px) 50%");
    await expect(select).toHaveCSS("padding-right", "32px");
  }
});
