import { afterEach, describe, expect, it, vi } from "vitest";

import { deferKoreanFont, loadAfterPageLoad } from "./defer-font";

describe("loadAfterPageLoad", () => {
  afterEach(() => vi.useRealTimers());

  it("load 이벤트 뒤 지연 시간이 지나야 불러온다", () => {
    vi.useFakeTimers();
    vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    const load = vi.fn();
    loadAfterPageLoad(load, 2000);
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1999);
    expect(load).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(load).toHaveBeenCalledOnce();
  });

  it("이미 load가 끝났으면 바로 지연 시간을 잰다", () => {
    vi.useFakeTimers();
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    const load = vi.fn();
    loadAfterPageLoad(load, 500);
    vi.advanceTimersByTime(500);
    expect(load).toHaveBeenCalledOnce();
  });

  it("한글 글꼴 CSS를 2초 뒤 불러와도 오류가 없다", async () => {
    vi.useFakeTimers();
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    deferKoreanFont();
    await vi.advanceTimersByTimeAsync(2000);
  });
});
