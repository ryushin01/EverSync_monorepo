import type { Settlement } from "./schema";

/** 스프레드시트가 수식으로 실행할 수 있는 첫 글자 */
const FORMULA_START = /^[=+\-@\t\r]/;

/** CSV 한 칸. 글자 값만 수식 주입을 막고(앞에 '), 쉼표·따옴표·줄바꿈이 있으면 따옴표로 감쌈 */
export function csvCell(value: string | number): string {
  // 숫자는 수식이 될 수 없으므로 그대로 둠(음수의 -를 막으면 합계를 낼 수 없음)
  if (typeof value === "number") return String(value);
  // 수식 첫 글자면 앞에 작은따옴표를 붙여 스프레드시트가 글자로 읽게 함
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  // 칸을 나누는 글자가 들어 있으면 따옴표로 감싸고, 안의 따옴표는 두 번 써서 벗어남
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** 머리 줄과 행을 CSV 글로. 엑셀이 UTF-8 한글을 읽도록 BOM을 붙이고 줄은 CRLF */
export function toCsv(
  header: readonly string[],
  rows: readonly (readonly (string | number)[])[],
): string {
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(","));
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

// sv-SE 로캘은 "2026-12-01 09:30" 꼴을 내 주어 날짜 글자를 직접 조립하지 않아도 됨
const stampFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

/** ISO 시각을 정렬하기 쉬운 한국 시각 "2026-12-01 09:30"으로 */
function stamp(iso: string): string {
  return stampFormat.format(new Date(iso));
}

/** 발행한 정산서 목록을 CSV로. 금액은 합계를 낼 수 있게 숫자 그대로 둠 */
export function settlementsCsv(
  settlements: readonly Settlement[],
  storeName: (storeId: string) => string,
): string {
  return toCsv(
    ["정산서", "매장", "주문", "면세 공급가", "과세 공급가", "부가세", "합계", "발행", "입금 확인"],
    settlements.map((item) => [
      item.id,
      storeName(item.storeId),
      // 주문 번호 여러 개는 한 칸에 띄어 적음(쉼표로 이으면 칸이 따옴표로 감싸짐)
      item.orderIds.join(" "),
      item.exemptSupply,
      item.taxableSupply,
      item.vat,
      item.total,
      stamp(item.issuedAt),
      // 입금 전이면 빈 칸으로 두어 거르기 쉽게 함
      item.paidAt ? stamp(item.paidAt) : "",
    ]),
  );
}
