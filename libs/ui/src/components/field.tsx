import { css } from "@emotion/react";
import { type ComponentProps, useId } from "react";

import { colors, TOUCH } from "../tokens";
import { eyebrow } from "./primitives";

const control = css`
  width: 100%;
  min-height: ${TOUCH}px;
  padding: 8px 12px;
  border: 1px solid ${colors.lineStrong};
  border-radius: 0;
  background: ${colors.surface};
  color: ${colors.ink};
  &[aria-invalid="true"] {
    border-color: ${colors.danger};
  }
`;

// 셀렉트의 네이티브 화살표는 오른쪽 테두리에 붙어 그려지므로 직접 그립니다.
// 보이는 꺾쇠 끝과 테두리 사이를 글자 왼쪽 여백(12px)에 맞춥니다(그림 둘레 빈 공간 약 3px을 뺀 9px). 색은 colors.ink입니다.
const selectArrow = css`
  &:not([multiple], [size]) {
    appearance: none;
    padding-right: 32px;
    background: ${colors.surface}
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 6 8 10.5 12.5 6' fill='none' stroke='%23ece6dc' stroke-width='1.5'/%3E%3C/svg%3E")
      no-repeat right 9px center / 16px;
  }
  /* 강제 색 모드에서는 시스템 색으로 그려지는 네이티브 화살표로 되돌립니다. */
  @media (forced-colors: active) {
    &:not([multiple], [size]) {
      appearance: auto;
      padding-right: 12px;
      background-image: none;
    }
  }
`;

interface BaseFieldProps {
  label: string;
  error?: string | undefined;
  hint?: string;
}

function useFieldIds(error: string | undefined, hint: string | undefined) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return { id, errorId, hintId, describedBy };
}

function Messages({
  error,
  hint,
  errorId,
  hintId,
}: {
  error?: string | undefined;
  hint?: string | undefined;
  errorId: string;
  hintId: string;
}) {
  return (
    <>
      {hint ? (
        <span id={hintId} css={{ color: colors.muted, fontSize: 14 }}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} css={{ color: colors.danger, fontSize: 14 }}>
          {error}
        </span>
      ) : null}
    </>
  );
}

const wrap = css`
  display: grid;
  gap: 6px;
`;

/** 레이블·힌트·오류가 연결된 입력칸(aria-invalid, aria-describedby) */
export function TextField({
  label,
  error,
  hint,
  type = "text",
  ...props
}: BaseFieldProps & ComponentProps<"input">) {
  const ids = useFieldIds(error, hint);
  return (
    <div css={wrap}>
      <label htmlFor={ids.id} css={eyebrow}>
        {label}
      </label>
      <input
        id={ids.id}
        type={type}
        css={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        {...props}
      />
      <Messages error={error} hint={hint} errorId={ids.errorId} hintId={ids.hintId} />
    </div>
  );
}

export function SelectField({
  label,
  error,
  hint,
  children,
  ...props
}: BaseFieldProps & ComponentProps<"select">) {
  const ids = useFieldIds(error, hint);
  return (
    <div css={wrap}>
      <label htmlFor={ids.id} css={eyebrow}>
        {label}
      </label>
      <select
        id={ids.id}
        css={[control, selectArrow]}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        {...props}
      >
        {children}
      </select>
      <Messages error={error} hint={hint} errorId={ids.errorId} hintId={ids.hintId} />
    </div>
  );
}

// 필수 검사 확인용 시험 줄(병합하지 않음)
