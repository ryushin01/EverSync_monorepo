/** @jsxImportSource react */
// 위 지시문: 이 파일은 Emotion 없이 그려 점주 앱(react-native-web) 번들에 Emotion이 딸려 가지 않게 함
import { RefreshCw } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { colors } from "./tokens";

/** 이만큼(화면에 보이는 거리, px) 넘게 당겼다 놓으면 새로 고침 */
export const PULL_THRESHOLD = 64;
const PULL_MAX = 96;
/** 손가락이 움직인 거리의 절반만 따라가 당기는 느낌(저항)을 줌 */
const RESISTANCE = 0.5;

/**
 * 웹용 당겨서 새로 고침(터치). react-native-web의 RefreshControl은 당김을 처리하지 않아 직접 만듦.
 * 스크롤이 맨 위일 때 시작한 터치만 당김으로 보고, 지금 당긴 거리(px)를 돌려줌(진행 표시는 앱이 그림).
 * `getScroller`가 없으면 문서 전체 스크롤을 기준으로 함.
 */
export function usePullToRefresh(
  onRefresh: () => void,
  getScroller?: () => HTMLElement | null,
): number {
  const [pull, setPull] = useState(0);
  const refresh = useEffectEvent(onRefresh);
  const scroller = useEffectEvent(() => getScroller?.() ?? null);

  useEffect(() => {
    const inner = scroller();
    const root = document.documentElement;
    const target = inner ?? root;
    const scrollTop = () => (inner ? inner.scrollTop : window.scrollY);
    // 브라우저 기본 당김 새로 고침(페이지 전체 다시 읽기)과 겹치지 않게 함
    const before = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = "contain";
    target.style.overscrollBehaviorY = "contain";

    let startY: number | null = null;
    let distance = 0;
    const start = (event: TouchEvent) => {
      const touch = event.touches[0];
      // 맨 위가 아니거나 두 손가락(확대)이면 당김으로 보지 않음
      startY = touch && event.touches.length === 1 && scrollTop() <= 0 ? touch.clientY : null;
      distance = 0;
    };
    const move = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (startY === null || !touch) return;
      // 당기다 위로 올려 스크롤이 생기면 당김을 거둠
      distance =
        scrollTop() > 0
          ? 0
          : Math.min(PULL_MAX, Math.max(0, (touch.clientY - startY) * RESISTANCE));
      setPull(distance);
    };
    const end = () => {
      if (startY === null) return;
      startY = null;
      if (distance >= PULL_THRESHOLD) refresh();
      distance = 0;
      setPull(0);
    };

    // 스크롤을 막지 않으므로 passive(기본 당김은 overscroll-behavior로 끔)
    target.addEventListener("touchstart", start, { passive: true });
    target.addEventListener("touchmove", move, { passive: true });
    target.addEventListener("touchend", end);
    target.addEventListener("touchcancel", end);
    return () => {
      root.style.overscrollBehaviorY = before;
      target.removeEventListener("touchstart", start);
      target.removeEventListener("touchmove", move);
      target.removeEventListener("touchend", end);
      target.removeEventListener("touchcancel", end);
    };
  }, []);

  return pull;
}

const INDICATOR = 40;

/**
 * 당김·새로 고침 진행 표시(장식). 안내 문구는 앱이 `role="status"`로 따로 알림.
 * Emotion 없이 인라인 스타일만 써서 점주 앱(react-native-web)과 피킹 앱이 함께 씀.
 * 스크롤 영역 바로 위에 두면 높이 0인 자리에서 아래로 내려옴.
 */
export function PullIndicator({ pull, refreshing }: { pull: number; refreshing: boolean }) {
  const icon = useRef<HTMLSpanElement>(null);
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = icon.current;
    // 움직임 줄이기 설정이면 돌리지 않음(표시만 보임). CSP 때문에 CSS 대신 Web Animations API를 씀
    if (!refreshing || reduced || !el || typeof el.animate !== "function") return;
    const spin = el.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
      duration: 800,
      iterations: Infinity,
    });
    return () => spin.cancel();
  }, [refreshing, reduced]);

  // 새로 고치는 동안에는 임계 위치에 머묾
  const offset = refreshing ? PULL_THRESHOLD : pull;
  return (
    <div aria-hidden="true" style={{ position: "relative", height: 0, zIndex: 5 }}>
      <div
        data-pull-indicator={refreshing ? "refreshing" : offset > 0 ? "pulling" : "idle"}
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          display: "grid",
          placeItems: "center",
          width: INDICATOR,
          height: INDICATOR,
          border: `1px solid ${colors.lineStrong}`,
          background: colors.surface,
          color: colors.signal,
          pointerEvents: "none",
          opacity: Math.min(1, offset / PULL_THRESHOLD),
          transform: `translate(-50%, ${offset - INDICATOR}px)`,
          // 손가락을 따라갈 때는 바로, 놓았을 때만 부드럽게 돌아감
          transition: offset === 0 && !reduced ? "transform 0.2s, opacity 0.2s" : "none",
        }}
      >
        <span
          ref={icon}
          style={{
            display: "grid",
            // 당긴 만큼 돌려 임계까지 얼마나 남았는지 보여 줌
            transform: reduced || refreshing ? undefined : `rotate(${offset * 4}deg)`,
          }}
        >
          <RefreshCw size={20} />
        </span>
      </div>
    </div>
  );
}
