import { css } from "@emotion/react";
import { storeName } from "@eversync/data";
import { useAppState, useDispatchNotice } from "@eversync/data/react";
import {
  draftSettlement,
  formatDateTime,
  formatKRW,
  groupUnsettledByStore,
  localToday,
  settlementsCsv,
} from "@eversync/domain";
import {
  Button,
  card,
  colors,
  dataTable,
  displayTitle,
  eyebrow,
  PageHeading,
  StatusMessage,
  TableScroll,
  usePageTitle,
} from "@eversync/ui";
import { Download } from "lucide-react";

import { OrderTable } from "../../../widgets/order-table";

/** 글을 파일로 내려받게 함. 서버 없이 브라우저 안에서 임시 주소(blob:)를 만들어 누르고 바로 지움 */
function downloadText(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // 내려받기가 시작됐으면 임시 주소는 필요 없으므로 바로 풀어 메모리를 돌려줌
  URL.revokeObjectURL(url);
}

export function SettlementsPage() {
  usePageTitle("정산", "유통사 어드민");
  const state = useAppState();
  const { notice, run, done } = useDispatchNotice();
  const groups = [...groupUnsettledByStore(state.orders)];

  const issue = (storeId: string, orderIds: string[]) =>
    run(
      { type: "issueSettlement", storeId, orderIds },
      `${storeName(state, storeId)} 정산서를 발행했습니다.`,
    );
  const paid = (settlementId: string) =>
    run({ type: "markPaid", settlementId }, `${settlementId} 입금을 확인했습니다.`);

  const exportCsv = () => {
    downloadText(
      `eversync-settlements-${localToday()}.csv`,
      settlementsCsv(state.settlements, (storeId) => storeName(state, storeId)),
    );
    // 파일 저장은 화면이 바뀌지 않으므로 role="status" 안내로 끝났음을 알림
    done(`정산서 ${state.settlements.length}건을 CSV 파일로 내려받았습니다.`);
  };

  return (
    <div css={{ display: "grid", gap: 48 }}>
      <PageHeading
        eyebrow="Settlement"
        title="정산"
        lead="실제로 담아 보낸 양만 청구합니다. 면세 식자재에는 부가세가 붙지 않습니다."
        size="md"
      />
      <StatusMessage message={notice.text} tone={notice.tone} />

      <section aria-labelledby="unsettled-title" css={{ display: "grid", gap: 24 }}>
        <h2 id="unsettled-title" css={eyebrow}>
          정산 대기 · 납품 완료 <span css={{ color: colors.ink }}>{groups.length}개 매장</span>
        </h2>
        {groups.length === 0 ? <p css={{ color: colors.muted }}>정산할 납품이 없습니다.</p> : null}
        {groups.map(([storeId, orders]) => {
          const draft = draftSettlement(storeId, orders, state.ingredients);
          return (
            <article
              key={storeId}
              aria-labelledby={`st-${storeId}`}
              css={[card, { display: "grid", gap: 16 }]}
            >
              <h3 id={`st-${storeId}`} css={[displayTitle, { fontSize: 30 }]}>
                {storeName(state, storeId)}
              </h3>
              <OrderTable
                state={state}
                orders={orders}
                caption={`납품 완료 ${orders.length}건`}
                label={`${storeName(state, storeId)} 납품 완료 표`}
              />
              <dl
                css={css`
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
                  gap: 12px;
                  & dt {
                    ${eyebrow};
                    font-size: 12px;
                  }
                  & dd {
                    font-size: 20px;
                  }
                `}
              >
                <div>
                  <dt>면세 공급가</dt>
                  <dd>{formatKRW(draft.exemptSupply)}</dd>
                </div>
                <div>
                  <dt>과세 공급가</dt>
                  <dd>{formatKRW(draft.taxableSupply)}</dd>
                </div>
                <div>
                  <dt>부가세</dt>
                  <dd>{formatKRW(draft.vat)}</dd>
                </div>
                <div>
                  <dt>청구 합계</dt>
                  <dd css={{ color: colors.signal }}>{formatKRW(draft.total)}</dd>
                </div>
              </dl>
              <Button
                variant="solid"
                css={{ justifySelf: "start" }}
                onClick={() => issue(storeId, draft.orderIds)}
              >
                정산서 발행<span className="visually-hidden"> · {storeName(state, storeId)}</span>
              </Button>
            </article>
          );
        })}
      </section>

      <section aria-labelledby="issued-title" css={{ display: "grid", gap: 12 }}>
        <h2 id="issued-title" css={eyebrow}>
          발행한 정산서
        </h2>
        {state.settlements.length === 0 ? (
          <p css={{ color: colors.muted }}>아직 발행한 정산서가 없습니다.</p>
        ) : (
          <TableScroll label="발행한 정산서 표">
            <table css={dataTable}>
              <caption>정산서 {state.settlements.length}건</caption>
              <thead>
                <tr>
                  <th scope="col">정산서</th>
                  <th scope="col">매장</th>
                  <th scope="col">발행</th>
                  <th scope="col" className="num">
                    부가세
                  </th>
                  <th scope="col" className="num">
                    합계
                  </th>
                  <th scope="col">입금</th>
                </tr>
              </thead>
              <tbody>
                {state.settlements.map((settlement) => (
                  <tr key={settlement.id}>
                    <th scope="row">{settlement.id}</th>
                    <td>{storeName(state, settlement.storeId)}</td>
                    <td>{formatDateTime(settlement.issuedAt)}</td>
                    <td className="num">{formatKRW(settlement.vat)}</td>
                    <td className="num">{formatKRW(settlement.total)}</td>
                    <td>
                      {settlement.paidAt ? (
                        <span css={{ color: colors.ok }}>
                          확인 {formatDateTime(settlement.paidAt)}
                        </span>
                      ) : (
                        <Button
                          css={{ minHeight: 36, padding: "4px 14px" }}
                          onClick={() => paid(settlement.id)}
                        >
                          입금 확인<span className="visually-hidden"> · {settlement.id}</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        {/* 내려받을 정산서가 있을 때만 버튼을 보여 줌(빈 파일을 만들지 않음) */}
        {state.settlements.length > 0 ? (
          <Button css={{ justifySelf: "start" }} onClick={exportCsv}>
            <Download size={16} aria-hidden="true" />
            CSV 내려받기
          </Button>
        ) : null}
      </section>
    </div>
  );
}
