import { useStoreRefresh } from "@eversync/data/react";
import {
  Button,
  buttonStyle,
  navLink,
  PageHeading,
  Shell,
  useFocusMainOnChange,
  usePageTitle,
} from "@eversync/ui";
import { PullIndicator, usePullToRefresh } from "@eversync/ui/pull-to-refresh";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";

import { DEMO, ROUTES } from "../shared/config";

export function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useFocusMainOnChange(pathname);
  // 대기열·피킹 목록 두 화면이 문서 스크롤을 함께 쓰므로 새로 고침도 틀 한 곳에 둠
  const { refreshing, notice, refresh } = useStoreRefresh();
  const pull = usePullToRefresh(refresh);
  return (
    <Shell
      code="Picking"
      label="피킹 태블릿"
      hubHref={ROUTES.hub}
      demo={DEMO}
      width={1080}
      nav={
        <div css={{ display: "flex", alignItems: "center", gap: 16 }}>
          <nav aria-label="피킹 메뉴">
            <Link to="/" css={navLink} activeOptions={{ exact: true }}>
              대기열
            </Link>
          </nav>
          {/* 당김 제스처를 쓸 수 없는 키보드·낭독기 사용자를 위한 같은 동작의 버튼 */}
          <Button variant="ghost" css={{ padding: "10px 12px" }} onClick={refresh}>
            <RefreshCw size={18} aria-hidden="true" />
            새로 고침
          </Button>
          {/* 본문 안내(StatusMessage)와 섞이지 않게 머리글에서 따로 알림 */}
          <span role={notice.tone === "error" ? "alert" : "status"} className="visually-hidden">
            {notice.text}
          </span>
        </div>
      }
    >
      <PullIndicator pull={pull} refreshing={refreshing} />
      <Outlet />
    </Shell>
  );
}

export function NotFound() {
  usePageTitle("없는 화면", "피킹 태블릿");
  return (
    <div css={{ display: "grid", gap: 24 }}>
      <PageHeading eyebrow="404" title="없는 화면" lead="주소를 다시 확인해 주세요." size="md" />
      <Link to="/" css={[buttonStyle("outline"), { justifySelf: "start" }]}>
        대기열로
      </Link>
    </div>
  );
}
