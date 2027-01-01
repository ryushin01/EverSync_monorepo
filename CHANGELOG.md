# 버전 기록

이 문서는 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) 형식을 따르고, 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.

## 1.8.9 - 2027-01-01

### 추가

- 비밀값 검사(gitleaks 8.30.1, 체크섬 고정)를 CI와 커밋 훅에 넣음. CI는 커밋 기록 전체를, 훅은 커밋할 변경만 봄

## 1.8.8 - 2027-01-01

의존성 묶음을 올렸습니다(Dependabot #70을 ryushin01 커밋으로 다시 만듦). 화면과 기능은 그대로입니다.

- 의존성: TanStack Router 1.172.1, lucide-react 1.96.0, `@vitejs/plugin-react` 6.4.0, jsdom 31.3.0, Steiger 0.11.1, `@feature-sliced/steiger-plugin` 0.10.0, Vite 8.4.6, `@rocicorp/zero` 1.14.0, globals 17.15.1, lint-staged 17.7.1, Nx 24.2.1, Stylelint 18.3.0, typescript-eslint 8.79.0

## 1.8.7 - 2027-01-01

### 보안

- 하위 의존성을 고친 판으로 올림 — `ws` 8.23.4·7.5.16, `@isaacs/nonrecursive-glob-match` 1.1.14. 1.8.6의 갱신 뒤 새로 드러난 보안 경고를 막음. 운영에서 돌아가는 화면과 기능은 그대로

## 1.8.6 - 2027-01-01

### 보안

- 하위 의존성을 고친 판으로 올림 — `minimatch` 11.0.31(보안 경고가 11.0.25에서 모두 고쳐짐), `js-yaml` 5.6.2. 운영에서 돌아가는 화면과 기능은 그대로

## 1.8.5 - 2026-12-25

### 수정

- 유통사 어드민의 셀렉트(발주 상태 거르기, 입고 식자재) 화살표가 오른쪽 테두리에 붙어 보이던 것을 고침(간격 1.5px → 글자 왼쪽 여백과 같은 12px). 네이티브 화살표를 끄고 직접 그리며, 강제 색 모드에서는 네이티브 모양 그대로

## 1.8.4 - 2026-12-25

### 보안

- 간접 의존성 `domutils`를 3.2.2에서 4.1.2로 올림(Dependabot 경고 6건, 높음 2·보통 4). 3.x에는 고친 판이 없어 `pnpm-workspace.yaml`의 `overrides`로 주 버전을 올리고, 짝이 맞는 `css-select` 7.0.0도 함께 올림. 점주 앱의 `react-native-svg` → `css-select` 경로에서만 쓰고, 앱은 그 기능(`react-native-svg/css`)을 쓰지 않아 화면과 기능은 그대로

## 1.8.3 - 2026-12-25

### 수정

- 브라우저 저장소에 쓰지 못해도(저장 공간 초과, 사생활 보호 모드로 `localStorage`가 막힘) 저장된 것처럼 보이던 것을 고침. 저장하지 못한 동안 화면 아래 `role="status"` 띠로 "이 브라우저에 저장하지 못했습니다. 새로 고치면 바뀐 내용이 사라집니다."를 보여 주고, 다시 저장되면 지움(`libs/data/src/storage-status.ts`, `createAppStore`의 `onPersist`)

## 1.8.2 - 2026-12-23

### 제거

- 어떤 화면도 보내지 않던 `replace` 액션(상태 통째로 바꾸기)을 리듀서와 `Action` 타입에서 지움. 데이터 초기화는 처음부터 `store.reset()`이 맡고 있었음

### 변경

- FSD 검사 도구 `steiger` 0.11.0·`@feature-sliced/steiger-plugin` 0.9.0(Dependabot #56을 다시 만듦. #56의 나머지 항목은 이미 올라가 있거나 내림이라 뺌)

## 1.8.1 - 2026-12-23

### 변경

- 의존성 마이너·패치 14개를 올림: `@lhci/cli` 0.18.0, `@playwright/test` 1.66.1, `html-validate` 11.29.0, `prettier` 3.10.3, `typescript-eslint` 8.76.0, `lucide-react`·`lucide-react-native` 1.94.0, `@types/react` 19.3.4, `jsdom` 31.3.0, `vite` 8.4.4, `react-native` 0.89.1, `react-native-web` 0.22.0, `@rocicorp/zero` 1.13.0, `tsx` 4.23.16
- CI 시각 회귀 컨테이너 이미지를 `@playwright/test`와 같은 `v1.66.1-noble`로 맞춤(버전이 어긋나면 브라우저 실행 파일을 찾지 못해 실패)
- Dependabot이 `@types/node` 메이저 업데이트를 제안하지 않게 함. 런타임 Node(24)보다 높은 타입(26)은 없는 API를 허용하므로 Node를 올릴 때 함께 올림

## 1.8.0 - 2026-12-22

### 추가

- 점주 모바일 앱(발주·재고·주문)과 피킹 태블릿 앱(대기열·피킹 목록)에 당겨서 새로 고침을 넣음. 화면을 맨 위에서 아래로 임계 거리(64px) 넘게 당겼다 놓으면 저장소를 다시 읽고(`store.reload()`), 그동안 진행 표시가 보였다 사라짐. 서버가 없는 기본 모드·오프라인에서도 같음
  - 네이티브는 `ScrollView`의 `RefreshControl`. react-native-web의 `RefreshControl`은 당김을 처리하지 않는 빈 `View`라서, 웹 데모(배포본)는 터치 당김 훅 `usePullToRefresh`와 진행 표시 `PullIndicator`(`@eversync/ui/pull-to-refresh`, Emotion 없음)를 직접 만들어 피킹 앱과 함께 씀
  - 브라우저 기본 당김 새로 고침과 겹치지 않게 `overscroll-behavior-y: contain`을 주고, 움직임 줄이기 설정이면 회전·전환을 뺌
  - 접근성: 당김을 쓸 수 없는 키보드·낭독기 사용자를 위해 두 앱 머리글에 "새로 고침" 버튼(44px)을 두고, 새로 고치는 중·끝남·실패를 `role="status"`(실패는 `role="alert"`)로 알림(`@eversync/data/react`의 `useStoreRefresh`)
- 테스트: 훅·진행 표시 단위 테스트, 두 앱의 버튼·터치 당김 컴포넌트 테스트, Playwright E2E(`e2e/pull-to-refresh.spec.ts`, 실제 터치 입력·axe)와 오프라인 E2E

### 변경

- README 스크린샷(점주 3장·피킹 2장)과 시각 회귀 기준 이미지(피킹 6장·점주 모바일 2장, CI 결과물)를 새 머리글에 맞춰 바꿈

## 1.7.1 - 2026-12-14

### 수정

- 보안: 간접 의존성 `css-what`을 6.2.2에서 8.1.0으로 올림(Dependabot 경고 3건, 선택자 파서). 6.x에는 패치판이 없어 `pnpm-workspace.yaml`의 `overrides`로 고정함. `react-native-svg`의 `css-select`가 쓰는 것으로, 앱은 그 경로(`react-native-svg/css`)를 쓰지 않음

## 1.7.0 - 2026-12-14

### 추가

- 유통사 어드민 정산 화면에서 발행한 정산서를 CSV로 내려받음(`CSV 내려받기`). 서버 없이 브라우저가 파일을 만들어 오프라인에서도 되고, 금액은 합계를 낼 수 있게 숫자 그대로, 시각은 한국 시각으로 적음. 수식으로 읽힐 수 있는 글자 값(`=`·`+`·`-`·`@`·탭으로 시작)은 앞에 `'`를 붙여 막음(`@eversync/domain`의 `toCsv`·`settlementsCsv`)

### 변경

- 화면마다 배열로 다시 쓰던 주문 상태 묶음 판정을 `@eversync/domain`의 `isPicked`·`isShipped`·`isClosed`로 모음(어드민 주문 표, 점주 발주 내역)
- 웹 데모 배너와 점주 앱에 두 벌이던 "데이터 초기화" 확인 상태를 `@eversync/data/react`의 `useDemoReset` 하나로 모음(동작은 그대로)

### 수정

- 1.6.1에서 루트만 올라가 어긋났던 앱·라이브러리 `package.json` 8곳의 `version`과 README 버전 배지(1.6.0)를 루트와 같은 값으로 맞춤

## 1.6.1 - 2026-12-14

### 변경

- 의존성 갱신(Dependabot PR 8건을 ryushin01 커밋으로): 그룹 PR #37과 그 후속 #43의 패키지(`@tanstack/react-router` 1.171.0, `vite` 8.4.2, `vitest` 5.1.2, `react-native` 0.89.0, `jsdom` 31.1.0, `html-validate` 11.28.0, `@lhci/cli` 0.17.0, `eslint` 10.16.0, `typescript-eslint` 8.75.0, `prettier` 3.10.2, `lucide-react` 1.89.0, `@fontsource/*` 5.3.1 등)
- `@playwright/test`를 설치된 판 1.66.0으로 맞추고, CI 시각 회귀 컨테이너 이미지를 `mcr.microsoft.com/playwright:v1.66.0-noble`로 맞춤(브라우저 판이 같아야 기준 이미지와 비교됨)
- GitHub Actions: `actions/checkout` v7, `actions/setup-node` v7, `pnpm/action-setup` v6, `actions/cache` v6, `actions/upload-artifact` v7(#24~#28)
- `@types/node`는 실행 환경(Node 24, `.node-version`)에 맞춰 24.19.5로만 올림. #30(26.x)은 Node 26 전용 API 타입이 섞여 들어오므로 반영하지 않음

## 1.6.0 - 2026-12-12

### 변경

- 로고 색: 바탕을 `#111214`에서 네이비 `#1e3a5f`로, 무한대를 `#00a6ed`에서 하늘색 `#87ceeb`로 바꿈. 로고 SVG와 파생 이미지(WebP·PNG·파비콘·앱 아이콘·OG)를 다시 만듦
- 프라이머리 컬러(`signal`)를 `#87ceeb`로 바꿈(바탕 대비 11.6:1, 그 위 글자 11.6:1). 초점 외곽선·점주 앱 탭·본문 바로가기 등 신호색을 쓰는 곳이 모두 따라 바뀜
- README 스크린샷과 시각 회귀 기준 이미지를 새 색으로 다시 찍음

## 1.5.0 - 2026-12-08

### 추가

- 화면 전환: 웹 앱 공통 틀(`Shell`)의 본문을 React 19.3 `<ViewTransition>`으로 감쌈. TanStack Router가 화면 이동을 `startTransition`으로 처리하므로 어드민·피킹에서 화면이 바뀔 때 겹쳐 바뀜(움직임 줄이기 설정이면 끔)
- 공용 저장소 `createSharedStore`·`startZeroSync`(`@eversync/data`), 안내 훅 `useDispatchNotice`(`@eversync/data/react`), 본문 초점 훅 `useFocusMainOnChange`(`@eversync/ui`), 주문 주소 검증 `orderIdSearchSchema`(`@eversync/domain`)

### 변경

- 경량화: zod를 `zod/mini`(함수형 API, 쓰는 검사만 번들에 들어감)로 바꿈. JS(gzip) 허브 114.1 → 96.8 kB, 점주 164.9 → 146.8 kB, 피킹 142.0 → 124.6 kB, 어드민 144.0 → 126.9 kB. 예산(`.size-limit.json`)은 그대로
- 공통화: 세 앱에 복사돼 있던 저장소 생성·Zero 연결, 화면 이동 때 본문 초점 옮기기, `?id=` 검증, 화면 여덟 곳의 "dispatch → 안내 문구" 상태를 위 공용 함수로 모음
- React 19 문법: `use(Context)`, `<Context value>`(`.Provider` 없이), 입력칸(`TextField`·`SelectField`)이 `ref`를 일반 prop으로 받음. 입고 폼의 `useRef` 제거
- 성능: `formatKRW`가 부를 때마다 `Intl.NumberFormat`을 새로 만들던 것을 한 번만 만듦
- 버전: 1.4.6~1.4.8에서 루트만 올라가 1.4.5에 머물던 앱·패키지 버전을 모두 1.5.0으로 맞춤
- 허브·피킹 앱의 쓰지 않는 `zod` 의존성 제거

### 수정

- 피킹: "한 팩 덜 담기"를 0팩까지(또는 "더 담기"를 끝까지) 누르면 버튼이 `disabled`가 되어 키보드 초점이 사라지던 문제. `aria-disabled`로 바꿔 초점이 남음(고치기 전에 실패하는 E2E를 먼저 넣음)
- 점주 재고: 폐기가 규칙에 막혀도 오류 문구가 성공 색·`role="status"`로 보이던 문제. 실패는 오류 색·`role="alert"`로 알림

## 1.4.8 - 2026-12-07

- 변경: 어드민 Lighthouse 성능 기준을 0.85에서 0.8로 낮춤(최소 점수 0.75 → 0.70). CI 측정값이 0.72 안팎에서 오르내려 재실행해야 통과하던 문제를 줄임

## 1.4.7 - 2026-12-07

- 수정: 오프라인 E2E의 "어드민 주문 상세"·"피킹 목록"이 간헐적으로 실패하던 문제. 이동할 경로를 찾으려고 먼저 연 목록 화면의 글꼴 요청이 끝나기 전에 다른 주소로 가면 브라우저가 요청을 중단해 '실패한 요청'으로 잡혔음. 경로를 찾은 뒤 네트워크가 잠잠해지기를 기다리도록 `e2e/helpers.ts`를 고침(앱 코드 변경 없음)

## 1.4.6 - 2026-12-07

- 수정: 앱 코드가 바뀌지 않은 PR(설정·문서만 바뀜)에서 CI의 "커버리지 표" 단계가 `coverage-summary.json이 없습니다`로 실패하던 문제. Nx가 영향받는 프로젝트만 테스트해 커버리지 파일이 없으면, CI에서는 안내만 출력하고 성공으로 끝냄(로컬은 기존대로 실패)

## 1.4.5 - 2026-12-06

### 변경

- 한글 글꼴 적용(전부 `@fontsource`, OFL): 점주 앱 Gowun Dodum, 피킹 태블릿 Black Han Sans, 유통사 어드민 Nanum Gothic(400·700). 한글은 글자 묶음별 조각이라 쓰는 글자의 조각만 받음. 허브는 그대로
- 어드민 영문·숫자 Archivo Narrow → Roboto Condensed. 점주 앱은 `fonts-owner.css`로 나눔(허브는 `fonts.css` 그대로)
- 시각 회귀 기준 이미지를 새 글꼴로 갱신
- 번들 예산: 점주 앱 CSS 1 kB → 1.2 kB(1.07 kB, 새 한글 `@font-face` 조각 선언 때문). 피킹·어드민 CSS 예산(500 B·650 B)은 내리지 않고 그대로

### 제거

- 눈누 글꼴 KBO 다이아고딕체(피킹)·원스토어 모바일고딕 본문체(어드민)와 글꼴 파일 3개. 눈누 라이선스가 파일 복제·배포 금지라 저장소에 둘 수 없어 되돌림
- 어드민 한글 지연 로드(`deferKoreanFont`, `fonts-admin-ko.css`)와 테스트, 미리 받기 플러그인의 woff 지원, 시각 회귀의 어드민 한글 대기, 쓰지 않는 `@fontsource/archivo-narrow`

## 1.4.4 - 2026-12-06

### 변경

- 화면별 글꼴 적용: 피킹 태블릿은 영문·숫자 Fjalla One(`@fontsource`) + 한글 KBO 다이아고딕체(눈누, 임베딩 허용·수정 금지라 서브셋 없이 원본 medium·bold), 유통사 어드민은 영문·숫자 Archivo Narrow + 한글 원스토어 모바일고딕 본문체(눈누, 원본 그대로). 한글 파일은 `unicode-range`로 한글이 있을 때만 받음. 어드민 한글 파일(1.3MB)은 첫 화면이 안정된 뒤(load 후 2초) 받음: 첫 화면 경로에 두면 Lighthouse 성능이 0.87 → 0.75(기준선)로 떨어졌고, 이렇게 하면 0.84~0.88. 받기 전에는 시스템 한글로 보임
- 앱마다 글꼴 CSS(`fonts-picking.css`·`fonts-admin.css`)가 `--font-*` 변수를 정하고 토큰 `fonts`가 읽음. 허브·점주 앱은 기본값(Barlow Condensed·시스템 한글) 그대로
- 피킹 첫 화면 글꼴 미리 받기를 Fjalla One·KBO medium·PT Serif 이탤릭으로 바꿈(미리 받기 플러그인이 woff도 찾음). Lighthouse 피킹 성능 1.0 유지(미리 받기 전에는 0.75). 오프라인 E2E의 글꼴 확인을 앱별 영문 글꼴로 바꿈
- 시각 회귀 기준 이미지(피킹·어드민)를 새 글꼴로 갱신

- 번들 예산: 피킹 CSS 300 B → 500 B(468 B), 어드민 CSS 300 B → 650 B(605 B). 새 글꼴 `@font-face` 선언 때문(글꼴 파일은 예산 밖)

### 보류

- 점주 앱 한글 "여기어때 잘난체 고딕": 눈누 표기가 "임베딩·BI/CI 조건부 허용"이라 웹 임베딩 허용 여부가 분명하지 않아 적용하지 않음(점주 앱은 그대로)

## 1.4.3 - 2026-12-06

### 변경

- 성능: 피킹 태블릿 첫 화면의 웹 글꼴 3개(Barlow Condensed 400·600, PT Serif 이탤릭)를 `<link rel="preload">`로 HTML과 함께 받음(빌드 플러그인 `eversyncFontPreload`, 해시가 붙은 파일 이름을 빌드 결과에서 찾음). 글꼴이 늦게 와 `font-display: swap`으로 글자를 다시 그리면 LCP가 밀렸음: Lighthouse에서 6번 중 3번이 LCP 3.9초였는데 6번 모두 0.8초, 성능 점수 0.88 → 1.0(이 Mac 기준)
- CI에서 피킹 성능 점수가 0.73까지 떨어져 기준(0.79)을 오가던 원인. 같은 코드의 11-27 판도 이 Mac에서는 0.88로 같아, 코드가 아니라 CI 러너가 느려지면서 늦은 글꼴 교체가 더 자주 LCP를 밀어낸 것

## 1.4.2 - 2026-12-06

### 변경

- 보안: 오버라이드로 minimatch 11.0.10(공유 패턴 캐시의 프로토타입 키 우회, 2026-12-05 경고)으로 올림(개발 도구 경로)

## 1.4.1 - 2026-12-05

### 추가

- Husky + lint-staged: 커밋 전에 스테이징된 파일에만 ESLint(--fix)·Stylelint(--fix)·Prettier를 실행(`prepare` 스크립트로 설치, 실패해도 설치는 계속)
- Stylelint(`stylelint-config-standard`)와 `pnpm lint:css`. `pnpm check static`(CI)에 포함
- `SECURITY.md`, `ROADMAP.md`, `docs/DEVELOPMENT.md`·`DEPLOYMENT.md`·`RUNBOOK.md`, `docs/adr/001`, PR 템플릿

### 변경

- 기존 CSS(`apps/owner/src/app/web.css`)의 형식 위반을 고침(빈 줄, `rgb()` 색 표기 등). BEM 클래스 이름과 `@import "…"` 문자열 표기는 허용
- README CI 배지가 main 기준으로 보이게 함
- `docs/architecture.md`의 `VITE_SITE_BASE` 기본값을 실제 값(`/`)으로 바로잡음

## 1.4.0 - 2026-12-05

### 변경

- 서비스 이름을 E2E에서 **EverSync(에버싱크)**로 바꿈: 화면 제목·`<title>`·메타·OG·대체 텍스트, 첫 화면 큰 제목(End to End → Ever Sync), 패키지 범위(`@e2e/*` → `@eversync/*`), 저장소 이름(`E2E_monorepo` → `EverSync_monorepo`)
- 로고를 팬케이크 일러스트에서 파란 무한대 표시(`libs/ui/src/brand/logo.svg`)로 바꾸고 크기별 WebP·PNG, 파비콘(16·32·48), 앱 아이콘, OG 이미지(1200×630)를 그 SVG로 다시 만듦
- 프라이머리 컬러(신호색 `signal`)를 노랑 `#f4e04d`에서 로고의 파랑 `#00a6ed`로 바꿈(바탕 대비 7.4:1, 그 위 글자 7.4:1)
- 배포를 GitHub Pages(`/E2E_monorepo/` 하위 경로)에서 Cloudflare Pages(https://eversync-ryushin01.pages.dev/, 도메인 루트)로 옮김. `deploy.yml`이 빌드·HTML 검사 뒤 `wrangler pages deploy`로 올리고, 보안·캐시 헤더는 `deploy/_headers`
- `VITE_SITE_BASE` 기본값을 `/`로, `VITE_SITE_ORIGIN` 기본값을 Pages 주소로 바꿈
- 로고 이미지는 `?no-inline`으로 가져와 늘 파일로 둠(새 로고의 160px WebP가 4KB보다 작아 JS에 base64로 들어가 앱마다 번들이 약 3KB 커지던 것을 막음)

### 제거

- 팬케이크 일러스트 원본(`logo-original.jpg`)과 첫 화면 바닥글·README의 Vecteezy 저작자 표기
- GitHub Pages 워크플로(`pages.yml`)와 쓰지 않던 Netlify 설정(`netlify.toml`)

## 1.3.5 - 2026-12-05

### 보안

- nx 24.0.6 → 24.1.1(minimatch 10.2.5 → 11.0.8, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4)
- `pnpm-workspace.yaml`의 `overrides`로 하위 의존성을 올림
  - cross-spawn 7.0.6 → 7.1.2(GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh)
  - gaxios 7.1.3 → 7.3.1: rimraf 5·glob 10.5.0 의존이 빠짐(GHSA-3g3m-2fjr-6pw4)
  - uuid 8.3.2 → 11.1.1(cloudevents, GHSA-w5hq-g745-h8pq)

## 1.3.4 - 2026-11-27

### 추가

- 커버리지(Vitest v8): 모든 프로젝트가 `vitest.coverage.ts`의 공통 설정으로 재고 기준 아래면 `pnpm test`가 실패. 로직 계층(`libs/domain` 전체, `libs/data`의 `reducer`·`store`·`sync`)은 80%, 그 밖은 도입 때 값의 기준선. `scripts/coverage-summary.mjs`가 표를 만들어 CI 작업 요약에 씀
- `createSwitchableStore`·`bindSyncStatus`·`createBrowserStore` 테스트(연결 뒤 위임·구독 해제·안내 갱신·다른 탭 반영·저장소를 못 쓸 때). `libs/data` 줄 커버리지 79.7% → 92.8%
- 시각 회귀(`e2e/visual.spec.ts`, `pnpm e2e:visual`): 11개 화면 × 데스크톱·태블릿·모바일 33장을 Playwright 공식 Docker 이미지에서 비교(시각 고정)
- 성능 예산: size-limit(`.size-limit.json`, 앱별 JS·CSS gzip), Lighthouse CI(`lighthouserc.cjs`, 앱별 점수, 파일로만 저장). 도입 때 잰 값이 기준
- `pnpm check [static|build|e2e|visual|lighthouse]`(`scripts/check.mjs`): CI와 같은 검사를 단계별로, Nx affected로 바뀐 프로젝트만. 단계별 시간 출력
- 문서 `docs/quality.md`

### 변경

- CI: `check`(필수 검사) `pnpm check static`, `e2e` `pnpm check build e2e`(한 번 빌드한 결과를 다시 씀), `visual`은 Playwright 이미지 컨테이너에서 `pnpm check site visual`, `lighthouse`는 앱마다 나란히. 문서만 바뀌면 건너뜀(작업 안의 경로 필터). 캐시: pnpm, Nx 로컬 캐시(`.nx/cache`), Vitest·Vite(`node_modules/.vite`), Playwright 브라우저. E2E 워커를 러너 코어 수만큼. 실패할 때만 Playwright 리포트·차이 이미지·Lighthouse 결과를 올림(7일)
- ESLint가 `*.cjs`도 Node 전역으로 봄

## 1.3.3 - 2026-11-27

### 추가

- 오프라인 E2E를 모든 화면·주요 상태로 넓힘: 어드민 주문 상세(빠져 있던 화면), 어드민 발주 상태별 목록 7가지, 발주 → 피킹 중 → 피킹 완료 → 출고 → 납품 검수 → 재고 → 정산서 발행 → 입금 → 정산 완료, 유통기한 재고(폐기, 입고 오류, 입고). 상태마다 내용·번들 글꼴·이미지 디코딩·아이콘(SVG)·외부 요청 0건·실패한 요청 0건·axe를 봄
- `e2e/zero-fallback.spec.ts`(`zero-fallback` 프로젝트): Zero 연결 모드로 빌드한 사이트(`pnpm build:zero` → `dist/site-zero`)에서 zero-cache가 없으면 세 앱이 기본 모드로 돌아가 시드 데이터로 뜨고 `role="status"` 안내가 보이는지, 그 상태에서 발주가 피킹 대기열로 이어지는지. CI e2e 작업과 `pnpm check`가 함께 돌림

### 변경

- E2E 서버 포트를 `E2E_PORT`(기본 4300, Zero 확인용은 그다음 번호)로 바꿀 수 있게 함. 오프라인 검사는 `baseURL`의 출처 밖을 끊으므로 배포본 주소로도 같은 검사를 돌릴 수 있음
- `scripts/serve-site.mjs`가 WebP·PNG·ICO·XML을 알맞은 Content-Type으로 보내고 `SITE_DIR`로 다른 빌드를 띄움. `scripts/assemble-site.mjs`는 `SITE_OUT`으로 모을 곳을 바꿈

## 1.3.2 - 2026-11-27

### 수정

- `VITE_SITE_BASE`·`VITE_SITE_ORIGIN`만 바꿔 다시 빌드하면(예: Netlify용 `VITE_SITE_BASE=/`) Nx 캐시가 옛 하위 경로로 만든 결과를 그대로 내던 문제: 두 변수를 build 캐시 입력에 더함. 빌드가 읽는 `VITE_` 변수가 모두 캐시 입력에 있는지 보는 테스트(`scripts/nx-inputs.test.mjs`, `pnpm test`에 포함)

## 1.3.1 - 2026-11-27

### 수정

- 점주 재고에서 묶음을 모두 폐기해 본문에 버튼이 없어지면 본문(스크롤 영역)을 키보드로 스크롤할 수 없던 문제(axe `scrollable-region-focusable`, WCAG 2.1.1): 본문이 초점을 받게 함(+단위·E2E 테스트)

## 1.3.0 - 2026-11-23

### 추가

- Zero 연결 모드 2단계: 주문 생애주기 전체(피킹 시작·담기·결품·완료·출고·납품 검수·정산)와 정산서(`settlements` 테이블, 발행·입금 확인)가 세 앱에 새로 고침 없이 동기화됨. 연결 모드에서 정산 목록이 비던 문제 해결(정산서를 Zero에서 읽음)
- `pnpm sync:verify`가 발주 → 피킹 → 출고 → 납품 검수 → 정산서 발행·입금 확인까지 세 컨텍스트로 검증

### 변경

- 어댑터의 변경 감지를 `changedById`로 일반화(주문·정산서 공통). 일련번호는 동기화된 주문·정산서 수 기준

## 1.2.0 - 2026-11-23

### 추가

- Zero(Rocicorp) 연결 모드(선택, 로컬 Docker 필요): `VITE_SYNC=zero`로 빌드·실행하면 발주(주문)가 다른 기기·브라우저 컨텍스트로 실시간 동기화됨. 1단계는 발주 한 가지(점주 발주 → 피킹 태블릿 대기열)까지
- `libs/sync-zero`: Zero 스키마(`orders`)·mutator(`orders.put`)·질의·저장소 어댑터·질의/변경 API 서버. 앱은 동적 import로만 불러와 기본 번들에 Zero 코드가 들어가지 않음
- `libs/data`: `createSwitchableStore`·`bindSyncStatus`. 서버에 3초 안에 닿지 않으면 기본 모드로 남고 `role="status"`로 안내(기본 모드에서는 화면·DOM 변화 없음)
- `docker-compose.zero.yml`(Postgres 18 논리 복제 + zero-cache 1.12.0, 데모 전용 접속 정보), `pnpm sync:up`·`sync:down`·`sync:api`·`sync:verify`(두 컨텍스트 동기화 검증, CI 제외)
- 문서 `docs/sync-zero.md`

### 변경

- 세 앱의 저장소를 `createSwitchableStore`로 감쌈(동작 동일, 앱별 JS +약 0.9 kB). Nx 빌드 캐시 입력에 `VITE_SYNC`·`VITE_ZERO_SERVER` 추가. Zero 모드 빌드일 때만 CSP `connect-src`에 zero-cache 주소를 더함

## 1.1.0 - 2026-11-23

### 추가

- 네 앱 `index.html`에 `<link rel="canonical">`(절대 주소, `/E2E_monorepo/` 포함)을 브랜드 플러그인으로 넣음. 고유한 title·description은 기존 값 유지
- 허브에 JSON-LD `WebSite`(name·url·description·inLanguage `ko`)와, 자바스크립트 없이도 읽히는 시각적으로 숨긴 `<h1>`(앱이 그려지면 React가 대체해 화면의 h1은 기존 "End to End" 하나)
- 빌드 산출물 생성기 `scripts/generate-seo.mjs`: `pnpm build` 끝에 `dist/site/sitemap.xml`(허브·점주·피킹·어드민 4개 주소, `lastmod`는 빌드 날짜)을 만들고 `og-image.png`가 1200×630 PNG인지 확인. 외부 요청 없음
- 테스트: `scripts/seo.test.mjs`(sitemap·og-image·index.html 메타·h1, `pnpm test`에 포함), `e2e/seo.spec.ts`(빌드 결과의 sitemap·메타·canonical·h1·JSON-LD), 플러그인 단위 테스트
- 문서 `docs/seo.md`(sitemap 주소, 하위 경로 사이트라 `robots.txt`는 두지 않는 이유)

## 1.0.2 - 2026-11-22

### 변경

- 로고를 흰 쉐브론 SVG에서 버터·꿀 팬케이크 일러스트로 바꿈. 원본(1920×1920 갈색 바탕)에서 바탕을 걷어 낸 투명 WebP(160·320·640, `srcset`)와 PNG를 `libs/ui/src/brand` 한 곳에 두고 웹·점주 앱(RN)·파비콘이 모두 여기서 읽음. 대체 텍스트 "E2E"
- 파비콘을 `favicon.ico`(16·32·48, 작은 크기에서도 보이게 팬케이크만 크게)로 바꾸고 `icon-512.png`·`apple-touch-icon.png`를 더함
- 브랜드 플러그인(`e2eBrand`)이 파비콘·아이콘 링크를 넣고, 허브 빌드가 이 파일들을 사이트 루트에 내보냄

### 추가

- 공유 미리보기: OG 이미지(1200×630, 로고 + E2E + 한 줄 소개)와 og·twitter 메타를 네 앱에 넣음(GitHub Pages 하위 경로 기준 절대 주소)
- 로고 일러스트 출처(Vecteezy, DnD Food Illustrator) 표기를 README 서드파티 고지와 첫 화면 바닥글에 넣음
- E2E: 파비콘·아이콘·OG 이미지 200, 네 앱의 OG·트위터 메타, 로고 이미지가 실제로 그려지는지와 대체 텍스트

### 수정

- og·twitter 설명이 비어 있던 문제: Prettier가 여러 줄로 나눈 `<meta name="description">`을 읽지 못했음(+단위·E2E 테스트)

### 제거

- 흰 쉐브론 로고(`logo.svg`)와 SVG 파비콘 생성 코드

## 1.0.1 - 2026-11-22

### 변경

- 배포를 GitHub Pages(https://ryushin01.github.io/E2E_monorepo/)로 옮김. main에 병합되면 `.github/workflows/pages.yml`이 빌드·HTML 검사 뒤 올림. Netlify 설정(`netlify.toml`)은 준비만 해 둠(계정 사용 한도로 사이트를 만들지 못함)
- 사이트를 하위 경로 `/E2E_monorepo/` 아래에 둠: 앱 base·라우터 basepath·첫 화면 링크·글꼴 경로를 한 설정(`VITE_SITE_BASE`, 기본 `/E2E_monorepo/`)에서 만듦
- 주문 상세 주소를 `/orders/PO-…`에서 `/order?id=PO-…`로 바꿈(피킹·어드민). 정적 호스팅에서 새로 고쳐도 열리게 하려고, 화면 경로마다 `index.html` 복사본을 만들고 그 밖의 주소는 `404.html`(첫 화면 링크)로 안내
- 보안 정책(CSP)을 응답 헤더 대신 빌드한 HTML의 `<meta http-equiv>`로 넣음(Pages는 헤더를 정할 수 없음). 개발 서버에는 넣지 않음

### 추가

- E2E: 모든 화면을 바로 열었을 때(새로 고침) 200, 끝에 `/`가 붙은 주소, 없는 주소의 404 안내, CSP `<meta>` 아래 콘솔 오류 0건. 로컬 미리보기 서버가 Pages처럼 하위 경로·301·404.html로 응답
- 점주 앱 탭이 끝 `/`가 붙은 주소에서도 맞는 탭을 고름

## 1.0.0 - 2026-11-22

### 추가

- 점주 모바일 앱(React Native, 웹 데모는 react-native-web): 메뉴별 판매 예정 개수 입력 → 레시피로 식자재 필요량 계산 → 영업일까지 유통기한이 남은 재고와 안전 재고 10%를 반영한 팩 단위 발주, 매장 재고(유통기한 순, 만료 폐기), 발주 내역과 납품 검수
- 피킹 태블릿 앱: 접수·피킹 중·출고 대기·출고됨 대기열, 먼저 만료되는 창고 묶음부터(FEFO) 창고 동선 순서로 만든 피킹 목록, 담기·덜 담기·결품 기록, 피킹 완료(창고 재고 차감)와 출고
- 유통사 어드민 웹: 단계별 흐름과 지표, 발주 목록(주소로 상태 거르기)·상세(접수 취소, 대신 납품 확인, 피킹 묶음, 진행 기록), 창고 재고와 입고 등록(검증·오류 연결), 매장별 정산서 발행(결품 제외, 과세 품목만 부가세 10%)과 입금 확인
- 첫 화면: 세 화면 축으로 들어가는 둘러보기 버튼, 다섯 단계 흐름, 지금 데이터
- 계산 순수 함수(`libs/domain`)와 상태 리듀서·시드·저장소(`libs/data`), 디자인 토큰·웹 공통 컴포넌트·로고·파비콘(`libs/ui`)
- 데모 모드(기본 켜짐, `VITE_DEMO=0`이면 끔): 오늘 기준 시드 데이터, 데모 안내와 데이터 초기화, 세 화면 축이 같은 브라우저 저장소를 함께 쓰고 다른 탭 변경을 바로 반영
- 오프라인 동작: 서버·외부 요청 없이 동작, 글꼴(OFL)·아이콘·로고를 번들에 포함
- 디자인: The Last Reviews(사용 허락)의 구도·타이포·인터랙션·색감을 세 화면 축에 맞춰 구현
- 품질: TypeScript strict, ESLint(jsx-a11y·react-hooks·`as` 금지), Steiger(FSD), Prettier, Vitest 단위·컴포넌트 테스트, Playwright E2E(전체 흐름, axe, 렌더링한 DOM html-validate, 키보드, 화면 폭별 넘침, CSP, 오프라인), 빌드 HTML html-validate, GitHub Actions CI
- 배포: Netlify 한 사이트(`/`, `/owner/`, `/picking/`, `/admin/`), 앱별 SPA 리디렉션, CSP 등 보안 헤더
