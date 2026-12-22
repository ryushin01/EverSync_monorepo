import { createAppStore, createDemoState, createMemoryStorage } from "@eversync/data";
import { AppStoreProvider, useDispatchNotice } from "@eversync/data/react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { logoImage, logoSrcSet, logoWidthFor } from "./brand";
import { eversyncBrand, eversyncFontPreload } from "./brand/vite-plugin";
import { TextField } from "./components/field";
import { Logo } from "./components/logo";
import { StatusMessage } from "./components/primitives";
import { Shell, useFocusMainOnChange } from "./components/shell";
import { PullIndicator, usePullToRefresh } from "./pull-to-refresh";

describe("로고", () => {
  it("brand 폴더의 이미지(여러 크기)를 쓰고 비율을 지킨다", () => {
    expect(logoImage.sources.map((source) => source.width)).toEqual([160, 320, 640]);
    expect(logoSrcSet()).toMatch(/160w, .*320w, .*640w$/);
    expect(logoWidthFor(100)).toBe(100);
  });

  it("옆에 글자가 없으면 대체 텍스트 EverSync, 있으면 장식", () => {
    const { rerender } = render(<Logo labelled size={40} />);
    const image = screen.getByRole("img", { name: "EverSync" });
    expect(image).toHaveAttribute("height", "40");
    expect(image).toHaveAttribute("srcset", logoSrcSet());
    rerender(<Logo />);
    expect(screen.queryByRole("img", { name: "EverSync" })).toBeNull();
  });
});

describe("브랜드 플러그인", () => {
  it("파비콘·아이콘 링크와 OG·트위터 메타를 사이트 절대 주소로 넣는다", async () => {
    const plugin = eversyncBrand("picking");
    const hook = plugin.transformIndexHtml;
    const handler = typeof hook === "function" ? hook : hook?.handler;
    if (!handler) throw new Error("transformIndexHtml 없음");
    const html = '<title>피킹 태블릿 · EverSync</title><meta name="description" content="설명">';
    const tags = await Reflect.apply(handler, {}, [html, {}]);
    const json = JSON.stringify(tags);
    expect(json).toContain('"href":"/favicon.ico"');
    expect(json).toContain('"content":"https://eversync-ryushin01.pages.dev/og-image.png"');
    expect(json).toContain('"content":"https://eversync-ryushin01.pages.dev/picking/"');
    expect(json).toContain('"content":"피킹 태블릿 · EverSync"');
    expect(json).toContain('"content":"summary_large_image"');
    expect(json).toContain(
      '"rel":"canonical","href":"https://eversync-ryushin01.pages.dev/picking/"',
    );
    expect(json).not.toContain("ld+json");
  });

  it("허브에만 JSON-LD WebSite를 넣는다", async () => {
    const hook = eversyncBrand("hub").transformIndexHtml;
    const handler = typeof hook === "function" ? hook : hook?.handler;
    if (!handler) throw new Error("transformIndexHtml 없음");
    const html = '<title>첫 화면 · EverSync</title><meta name="description" content="설명 <b>">';
    const tags: unknown = await Reflect.apply(handler, {}, [html, {}]);
    const script = Array.isArray(tags)
      ? tags.find((tag) => tag?.tag === "script" && tag.attrs?.type === "application/ld+json")
      : undefined;
    if (!script) throw new Error("JSON-LD 없음");
    expect(script.children).not.toContain("<");
    expect(JSON.parse(script.children)).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "EverSync",
      url: "https://eversync-ryushin01.pages.dev/",
      description: "설명 <b>",
      inLanguage: "ko",
    });
  });

  it("Prettier가 여러 줄로 나눈 <meta name=description>에서도 설명을 읽는다", async () => {
    const hook = eversyncBrand("hub").transformIndexHtml;
    const handler = typeof hook === "function" ? hook : hook?.handler;
    if (!handler) throw new Error("transformIndexHtml 없음");
    const html =
      '<meta\n      name="description"\n      content="여러 줄 설명"\n    />\n<title>첫 화면 · EverSync</title>';
    const json = JSON.stringify(await Reflect.apply(handler, {}, [html, {}]));
    expect(json).toContain('"property":"og:description","content":"여러 줄 설명"');
    expect(json).toContain('"name":"twitter:description","content":"여러 줄 설명"');
  });
});

describe("글꼴 미리 받기 플러그인", () => {
  it("빌드 결과에서 고른 글꼴(해시가 붙은 이름)만 앱 경로 기준 preload 링크로 넣는다", async () => {
    const plugin = eversyncFontPreload([
      "barlow-condensed-latin-400-normal",
      "pt-serif-latin-400-italic",
    ]);
    const configHook = plugin.configResolved;
    const configResolved = typeof configHook === "function" ? configHook : configHook?.handler;
    if (!configResolved) throw new Error("configResolved 없음");
    await Reflect.apply(configResolved, {}, [{ base: "/picking/" }]);
    const hook = plugin.transformIndexHtml;
    const handler = typeof hook === "function" ? hook : hook?.handler;
    if (!handler) throw new Error("transformIndexHtml 없음");
    const bundle = {
      "assets/barlow-condensed-latin-400-normal-Dc2u_eUW.woff2": {},
      "assets/barlow-condensed-latin-500-normal-BgYH2mbd.woff2": {},
      "assets/pt-serif-latin-400-italic-zg5EJ2cW.woff2": {},
      "assets/index-DR6hpuox.js": {},
    };
    const tags: unknown = await Reflect.apply(handler, {}, ["<html></html>", { bundle }]);
    expect(tags).toEqual([
      {
        tag: "link",
        attrs: {
          rel: "preload",
          href: "/picking/assets/barlow-condensed-latin-400-normal-Dc2u_eUW.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: true,
        },
        injectTo: "head",
      },
      {
        tag: "link",
        attrs: {
          rel: "preload",
          href: "/picking/assets/pt-serif-latin-400-italic-zg5EJ2cW.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: true,
        },
        injectTo: "head",
      },
    ]);
  });
});

describe("TextField", () => {
  it("레이블로 찾을 수 있고 오류를 aria로 잇는다", () => {
    render(<TextField label="입고 수량" hint="팩 단위" error="1팩 이상 입력하세요" />);
    const input = screen.getByRole("textbox", { name: "입고 수량" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("팩 단위 1팩 이상 입력하세요");
  });
});

describe("Shell과 데모 안내", () => {
  it("본문 바로가기와 데모 초기화(확인 후)", async () => {
    const user = userEvent.setup();
    const store = createAppStore({
      storage: createMemoryStorage(),
      storageKey: "k",
      createInitial: createDemoState,
    });
    const orderId = store.getState().orders.find((order) => order.status === "submitted")?.id ?? "";
    store.dispatch({ type: "cancelOrder", orderId });

    render(
      <AppStoreProvider store={store}>
        <Shell code="ADMIN" label="유통사 어드민" hubHref="/" demo>
          <p>본문</p>
        </Shell>
      </AppStoreProvider>,
    );
    expect(screen.getByRole("link", { name: "본문 바로가기" })).toHaveAttribute("href", "#main");
    expect(screen.getByRole("main")).toHaveTextContent("본문");

    await user.click(screen.getByRole("button", { name: "데이터 초기화" }));
    await user.click(screen.getByRole("button", { name: "취소" }));
    expect(store.getState().orders.find((order) => order.id === orderId)?.status).toBe("cancelled");

    await user.click(screen.getByRole("button", { name: "데이터 초기화" }));
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    expect(screen.getByRole("status")).toHaveTextContent("처음 상태로 되돌렸습니다");
    expect(store.getState().orders.find((order) => order.id === orderId)?.status).toBe("submitted");
  });

  it("데모가 아니면 안내를 보이지 않는다", () => {
    const store = createAppStore({
      storage: createMemoryStorage(),
      storageKey: "k",
      createInitial: createDemoState,
    });
    render(
      <AppStoreProvider store={store}>
        <Shell code="ADMIN" label="유통사 어드민" hubHref="/" demo={false}>
          <p>본문</p>
        </Shell>
      </AppStoreProvider>,
    );
    expect(screen.queryByRole("region", { name: "데모 안내" })).toBeNull();
  });
});

describe("dispatch 안내(useDispatchNotice)", () => {
  function Discard() {
    const { notice, run } = useDispatchNotice();
    return (
      <>
        <button
          type="button"
          onClick={() =>
            run({ type: "discardStock", storeId: "seongsu", lotId: "없는 묶음" }, "폐기했습니다.")
          }
        >
          폐기
        </button>
        <StatusMessage message={notice.text} tone={notice.tone} />
      </>
    );
  }

  it("규칙에 어긋나면 성공 안내가 아니라 오류(alert)로 알린다", async () => {
    const store = createAppStore({
      storage: createMemoryStorage(),
      storageKey: "t",
      createInitial: createDemoState,
    });
    render(
      <AppStoreProvider store={store}>
        <Discard />
      </AppStoreProvider>,
    );
    await userEvent.setup().click(screen.getByRole("button", { name: "폐기" }));
    expect(screen.getByRole("alert")).toHaveTextContent("재고를 찾을 수 없습니다");
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("useFocusMainOnChange", () => {
  function Page({ path }: { path: string }) {
    useFocusMainOnChange(path);
    return (
      <main id="main" tabIndex={-1}>
        {path}
      </main>
    );
  }

  it("첫 화면에서는 초점을 옮기지 않고, 화면이 바뀌면 본문으로 옮긴다", () => {
    const { rerender } = render(<Page path="/" />);
    expect(screen.getByRole("main")).not.toHaveFocus();
    rerender(<Page path="/orders" />);
    expect(screen.getByRole("main")).toHaveFocus();
  });
});

describe("당겨서 새로 고침(usePullToRefresh)", () => {
  function Scroller({ onRefresh }: { onRefresh: () => void }) {
    const pull = usePullToRefresh(onRefresh, () => document.getElementById("list"));
    return (
      <>
        <PullIndicator pull={pull} refreshing={false} />
        <div id="list" role="list" aria-label="목록" />
      </>
    );
  }
  const drag = (el: HTMLElement, from: number, to: number) => {
    fireEvent.touchStart(el, { touches: [{ clientY: from }] });
    fireEvent.touchMove(el, { touches: [{ clientY: to }] });
    fireEvent.touchEnd(el);
  };

  it("맨 위에서 임계 거리 넘게 당겼다 놓으면 새로 고친다", () => {
    const onRefresh = vi.fn();
    render(<Scroller onRefresh={onRefresh} />);
    const list = screen.getByRole("list", { name: "목록" });
    // 브라우저 기본 당김 새로 고침과 겹치지 않게 막음
    expect(list.style.overscrollBehaviorY).toBe("contain");

    drag(list, 0, 60);
    expect(onRefresh).not.toHaveBeenCalled();
    drag(list, 0, 200);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("스크롤이 맨 위가 아니면 당겨도 새로 고치지 않는다", () => {
    const onRefresh = vi.fn();
    render(<Scroller onRefresh={onRefresh} />);
    const list = screen.getByRole("list", { name: "목록" });
    list.scrollTop = 120;
    drag(list, 0, 300);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("스크롤 영역을 주지 않으면 문서 전체에서 당김을 받는다", () => {
    const onRefresh = vi.fn();
    function Page() {
      usePullToRefresh(onRefresh);
      return <p>본문</p>;
    }
    const { unmount } = render(<Page />);
    drag(screen.getByText("본문"), 10, 260);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    unmount();
    expect(document.documentElement.style.overscrollBehaviorY).toBe("");
  });

  it("진행 표시는 장식이라 낭독기에 숨기고, 새로 고치는 동안 보인다", () => {
    const { container, rerender } = render(<PullIndicator pull={0} refreshing={false} />);
    const indicator = () => container.querySelector("[data-pull-indicator]");
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(indicator()).toHaveAttribute("data-pull-indicator", "idle");
    expect(indicator()).toHaveStyle({ opacity: "0" });
    rerender(<PullIndicator pull={0} refreshing />);
    expect(indicator()).toHaveAttribute("data-pull-indicator", "refreshing");
    expect(indicator()).toHaveStyle({ opacity: "1" });
  });
});
