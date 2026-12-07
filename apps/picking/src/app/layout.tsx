import {
  buttonStyle,
  navLink,
  PageHeading,
  Shell,
  useFocusMainOnChange,
  usePageTitle,
} from "@eversync/ui";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";

import { DEMO, ROUTES } from "../shared/config";

export function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useFocusMainOnChange(pathname);
  return (
    <Shell
      code="Picking"
      label="피킹 태블릿"
      hubHref={ROUTES.hub}
      demo={DEMO}
      width={1080}
      nav={
        <nav aria-label="피킹 메뉴">
          <Link to="/" css={navLink} activeOptions={{ exact: true }}>
            대기열
          </Link>
        </nav>
      }
    >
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
