/**
 * 큰 글꼴 CSS를 첫 화면이 안정된 뒤(load 후 delay ms) 받음. 받기 전에는 시스템 글꼴, 받으면 바뀜.
 * 이미 load가 끝났으면 바로 시간을 잼.
 */
export function loadAfterPageLoad(load: () => unknown, delay = 2000): void {
  const start = () => void setTimeout(load, delay);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

/** 어드민 한글 글꼴(원스토어 모바일고딕, 1.3MB)을 첫 화면 뒤에 받음 */
export function deferKoreanFont(): void {
  loadAfterPageLoad(() => import("@eversync/ui/fonts-admin-ko.css"));
}
