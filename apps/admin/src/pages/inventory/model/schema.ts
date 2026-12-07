import { z } from "zod/mini";

/** 창고 입고 폼 입력 검증(폼 값은 모두 문자열로 들어옴) */
export const receiveLotFormSchema = z.object({
  ingredientId: z.string().check(z.minLength(1, "식자재를 고르세요")),
  packs: z.pipe(
    z.coerce.number({ error: "숫자로 입력하세요" }),
    z
      .int("정수로 입력하세요")
      .check(z.gte(1, "1팩 이상 입력하세요"), z.lte(999, "999팩 이하로 입력하세요")),
  ),
  expiresOn: z.iso.date("유통기한 날짜를 입력하세요"),
  location: z
    .string()
    .check(
      z.trim(),
      z.toUpperCase(),
      z.regex(/^[A-Z]-\d{2}-\d$/, "C-01-1처럼 구역-열-칸 형식으로 입력하세요"),
    ),
});

export type ReceiveLotForm = z.infer<typeof receiveLotFormSchema>;
export type ReceiveLotField = keyof ReceiveLotForm;
