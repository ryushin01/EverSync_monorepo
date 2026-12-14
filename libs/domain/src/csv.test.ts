import { describe, expect, it } from "vitest";

import { csvCell, settlementsCsv, toCsv } from "./csv";
import type { Settlement } from "./schema";

const settlement: Settlement = {
  id: "S-0001",
  storeId: "st-1",
  orderIds: ["O-1", "O-2"],
  taxableSupply: 10000,
  exemptSupply: 5000,
  vat: 1000,
  total: 16000,
  issuedAt: "2026-12-01T00:30:00.000Z",
  paidAt: null,
};

describe("csvCell", () => {
  it("쉼표·따옴표·줄바꿈이 있으면 따옴표로 감싸고 따옴표는 두 번 쓴다", () => {
    expect(csvCell('한끼, "성수"점')).toBe('"한끼, ""성수""점"');
    expect(csvCell("두\n줄")).toBe('"두\n줄"');
  });

  it("수식으로 읽힐 수 있는 글자로 시작하면 앞에 작은따옴표를 붙인다", () => {
    for (const value of ["=1+1", "+82", "-3", "@sum", "\t탭"]) {
      expect(csvCell(value)).toBe(`'${value}`);
    }
  });

  it("숫자는 그대로 둔다(음수도 수식으로 보지 않는다)", () => {
    expect(csvCell(-1200)).toBe("-1200");
  });
});

describe("toCsv", () => {
  it("엑셀이 한글을 읽도록 BOM으로 시작하고 줄은 CRLF로 나눈다", () => {
    expect(toCsv(["가", "나"], [[1, "둘"]])).toBe("\uFEFF가,나\r\n1,둘\r\n");
  });
});

describe("settlementsCsv", () => {
  it("정산서마다 한 줄, 금액은 숫자 그대로, 입금 전이면 입금 칸을 비운다", () => {
    const csv = settlementsCsv([settlement], () => "한끼 성수점");
    const [head, row] = csv.replace("\uFEFF", "").trim().split("\r\n");
    expect(head).toBe("정산서,매장,주문,면세 공급가,과세 공급가,부가세,합계,발행,입금 확인");
    expect(row).toBe("S-0001,한끼 성수점,O-1 O-2,5000,10000,1000,16000,2026-12-01 09:30,");
  });

  it("입금을 확인한 정산서는 한국 시각으로 입금 시각을 적는다", () => {
    const csv = settlementsCsv([{ ...settlement, paidAt: "2026-12-02T15:05:00.000Z" }], () => "점");
    expect(csv).toContain(",2026-12-03 00:05\r\n");
  });
});
