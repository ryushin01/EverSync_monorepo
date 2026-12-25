export const UNSAVED_MESSAGE =
  "이 브라우저에 저장하지 못했습니다. 새로 고치면 바뀐 내용이 사라집니다.";

/**
 * 저장 결과를 받아, 저장하지 못한 동안만 `role="status"` 띠로 알림(저장 공간 초과·사생활 보호 모드).
 * 저장이 잘 되는 동안에는 아무것도 만들지 않고, 다시 저장되면 띠를 지움.
 */
export function createStorageStatus(doc: Document = document): (saved: boolean) => void {
  let el: HTMLElement | null = null;
  return (saved) => {
    if (saved) {
      el?.remove();
      el = null;
      return;
    }
    if (el) return;
    el = doc.createElement("div");
    el.setAttribute("role", "status");
    el.setAttribute("data-storage-status", "");
    // 연결 모드 안내 띠(bindSyncStatus, bottom 8px)와 겹치지 않게 그 위에 둠
    el.style.cssText =
      "position:fixed;left:50%;bottom:48px;transform:translateX(-50%);z-index:50;" +
      "max-width:90vw;padding:6px 12px;border-radius:6px;font:13px/1.4 system-ui,sans-serif;" +
      "background:#1f2937;color:#fff;";
    el.textContent = UNSAVED_MESSAGE;
    doc.body.append(el);
  };
}
