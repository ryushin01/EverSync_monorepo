# 시퀀스 다이어그램

EverSync는 서버 없이 브라우저 저장소(`localStorage`) 하나를 네 앱(첫 화면·점주·피킹·어드민)이 함께 쓰는 구조입니다. 모든 상태 변경은 `store.dispatch(action)` → 순수 리듀서(`libs/data/src/reducer.ts`의 `reduce`)로 하고, 계산은 `libs/domain`의 순수 함수가 합니다. (1.8.3 기준)

## 1. 상태 변경 한 번(dispatch)

화면이 액션을 보내면 저장소가 리듀서로 다음 상태를 만들고, 저장한 뒤 구독자에게 알립니다. 규칙 위반은 `DomainError` 메시지로 돌려 화면에 보여 줍니다(`libs/data/src/store.ts`의 `createAppStore`).

```mermaid
sequenceDiagram
    actor 사용자
    participant 화면 as 앱 화면<br/>(useAppState·useDispatchNotice)
    participant 저장소 as AppStore<br/>(createAppStore)
    participant 리듀서 as reduce<br/>(libs/data)
    participant 도메인 as libs/domain<br/>(계산 순수 함수)
    participant LS as localStorage<br/>(키 e2e:demo:v1 / e2e:v1)

    사용자->>화면: 버튼(발주·피킹 기록·출고·검수·정산 등)
    화면->>저장소: dispatch(action)
    저장소->>리듀서: reduce(state, action, { now, today })
    리듀서->>도메인: transition·createPickList·draftSettlement 등
    alt 규칙 위반(DomainError)
        리듀서-->>저장소: throw DomainError
        저장소-->>화면: { ok: false, message }
        화면-->>사용자: 오류 안내(role="alert")
    else 성공
        리듀서-->>저장소: 다음 상태
        저장소->>LS: setItem(JSON) — 가득 차도 화면은 계속 동작하고 저장 실패를 role=status로 알림
        저장소-->>화면: emit() → 구독자 다시 그림, { ok: true }
        화면-->>사용자: 결과 안내(role="status")
    end
```

## 2. 발주 → 피킹 → 출고 → 검수 → 정산

주문 상태는 `submitted → picking → picked → shipped → delivered → settled`로만 움직이고(`libs/domain/src/order-status.ts`의 `transition`), 취소는 `submitted`에서만 됩니다. 각 앱이 보내는 액션은 아래와 같습니다.

```mermaid
sequenceDiagram
    actor 점주 as 점주 앱(/owner/)
    actor 피킹 as 피킹 태블릿(/picking/)
    actor 어드민 as 유통사 어드민(/admin/)
    participant 저장소 as 공유 저장소<br/>(dispatch → reduce)

    점주->>저장소: savePlan(판매 계획)
    점주->>저장소: placeOrder(매장, 영업일, 줄) — 지난 날짜·빈 발주는 거절
    Note over 저장소: 상태 submitted
    피킹->>저장소: startPicking → createPickList(유통기한 빠른 순 FEFO)
    Note over 저장소: 상태 picking
    loop 줄마다
        피킹->>저장소: recordPick(pickId, 담은 팩 수)
    end
    피킹->>저장소: completePicking — 덜 담은 줄이 있으면 거절, 창고 재고 차감(deductWarehouse)
    Note over 저장소: 상태 picked
    피킹->>저장소: ship
    Note over 저장소: 상태 shipped
    점주->>저장소: receive(검수, 어드민 주문 상세에서 대신 확인도 됨) → receiveIntoStock(매장 재고에 유통기한과 함께 입고)
    Note over 저장소: 상태 delivered
    어드민->>저장소: issueSettlement(매장, 주문들) → draftSettlement(면세·과세·부가세)
    Note over 저장소: 상태 settled
    어드민->>저장소: markPaid(정산서) — 이미 입금 확인한 정산서는 거절
    어드민->>저장소: receiveWarehouseLot(창고 입고, 1팩 이상·유통기한 지나지 않음)
    점주->>저장소: discardStock(매장 재고 폐기)
```

## 3. 다른 탭·새로 고침과의 동기화

네 앱은 같은 출처(`https://eversync-ryushin01.pages.dev/`)라 브라우저 저장소를 함께 씁니다. 한 탭이 저장하면 다른 탭은 `storage` 이벤트로 다시 읽습니다(`createBrowserStore`). 당겨서 새로 고침과 머리글의 "새로 고침" 버튼은 같은 `useStoreRefresh`로 `store.reload()`를 부릅니다.

```mermaid
sequenceDiagram
    participant 탭A as 탭 A(예: 피킹)
    participant LS as localStorage
    participant 탭B as 탭 B(예: 어드민)
    actor 사용자

    탭A->>LS: setItem(키, 새 상태)
    LS-->>탭B: storage 이벤트(같은 키 또는 key=null)
    탭B->>LS: reload() → getItem → appStateSchema(zod)로 검증
    alt 깨졌거나 버전이 다름
        탭B->>탭B: 처음 상태(데모면 시드)로 다시 만듦
    end
    탭B-->>탭B: emit() → 화면 갱신

    사용자->>탭B: 맨 위에서 64px 넘게 당김 또는 "새로 고침" 버튼
    탭B->>LS: useStoreRefresh → store.reload()
    탭B-->>사용자: 진행·끝남 role="status"(실패는 role="alert")
```

## 4. 선택 모드: Zero 연결(`VITE_SYNC=zero`)

기본 빌드에는 Zero 코드가 없습니다. Zero 모드 빌드에서만 `startZeroSync`가 `@eversync/sync-zero`를 받아 연결을 시도하고, 3초 안에 첫 동기화가 끝나지 않으면 브라우저 저장소 모드로 남습니다(`libs/data/src/sync.ts`의 `createSwitchableStore`). 자세한 내용은 [sync-zero.md](sync-zero.md).

```mermaid
sequenceDiagram
    participant 앱 as 앱(Zero 모드 빌드)
    participant 전환 as SwitchableStore
    participant 기본 as 브라우저 저장소(AppStore)
    participant Zero as createZeroStore<br/>(@rocicorp/zero)
    participant 서버 as zero-cache<br/>(로컬 Docker, 기본 http://localhost:4848)

    앱->>전환: startZeroSync(store, import("@eversync/sync-zero"))
    전환->>Zero: connect(factory, 3000ms)
    Zero->>서버: 주문·정산 쿼리 첫 동기화(run complete)
    alt 3초 안에 완료
        서버-->>Zero: 행
        Zero-->>전환: 연결된 저장소
        전환-->>앱: 모드 zero, 안내 "Zero 연결 모드…"(role="status")
        앱->>전환: dispatch(action)
        전환->>Zero: reduce 후 바뀐 주문·정산만 mutate(put), 반영 전까지 대기 목록으로 덮어 읽음
    else 시간 초과·실패
        전환-->>앱: 모드 local, 안내 "동기화 서버에 닿지 않아 이 브라우저 저장소로…"
        Note over 전환,기본: 늦게 붙은 연결은 닫음, 계속 기본 저장소 사용
    end
```
