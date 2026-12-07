import { z } from "zod/mini";

/** YYYY-MM-DD 형식의 날짜(시간대 없이 달력 날짜만 다룸) */
export const isoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof isoDateSchema>;

/** 기준 단위: 무게는 g, 부피는 ml, 낱개는 ea */
export const unitSchema = z.enum(["g", "ml", "ea"]);
export type Unit = z.infer<typeof unitSchema>;

export const storageSchema = z.enum(["chilled", "frozen", "ambient"]);
export type Storage = z.infer<typeof storageSchema>;

export const ingredientSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
  unit: unitSchema,
  /** 한 팩(발주 단위)에 든 기준 단위 양 */
  packSize: z.int().check(z.positive()),
  packLabel: z.string().check(z.minLength(1)),
  /** 한 팩 공급가(원, 부가세 별도) */
  packPrice: z.int().check(z.nonnegative()),
  storage: storageSchema,
  /** 입고일부터 유통기한까지 일 수 */
  shelfLifeDays: z.int().check(z.positive()),
  /** 부가세 과세 품목인지(가공식품 등). 미가공 농·축·수산물은 면세 */
  taxable: z.boolean(),
});
export type Ingredient = z.infer<typeof ingredientSchema>;

export const recipeLineSchema = z.object({
  ingredientId: z.string().check(z.minLength(1)),
  /** 메뉴 1개에 드는 기준 단위 양 */
  amount: z.number().check(z.positive()),
});
export type RecipeLine = z.infer<typeof recipeLineSchema>;

export const menuSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
  recipe: z.array(recipeLineSchema).check(z.minLength(1)),
});
export type Menu = z.infer<typeof menuSchema>;

export const storeSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
  owner: z.string().check(z.minLength(1)),
});
export type Store = z.infer<typeof storeSchema>;

/** 매장(점주)이 가진 재고 묶음. 양은 기준 단위 */
export const stockLotSchema = z.object({
  id: z.string().check(z.minLength(1)),
  ingredientId: z.string().check(z.minLength(1)),
  amount: z.number().check(z.nonnegative()),
  expiresOn: isoDateSchema,
  receivedOn: isoDateSchema,
});
export type StockLot = z.infer<typeof stockLotSchema>;

/** 유통사 창고 재고 묶음. 양은 팩 수 */
export const warehouseLotSchema = z.object({
  id: z.string().check(z.minLength(1)),
  ingredientId: z.string().check(z.minLength(1)),
  packs: z.int().check(z.nonnegative()),
  expiresOn: isoDateSchema,
  location: z.string().check(z.minLength(1)),
});
export type WarehouseLot = z.infer<typeof warehouseLotSchema>;

export const salesPlanEntrySchema = z.object({
  menuId: z.string().check(z.minLength(1)),
  quantity: z.int().check(z.nonnegative(), z.lte(9999)),
});
export type SalesPlanEntry = z.infer<typeof salesPlanEntrySchema>;

export const orderStatusSchema = z.enum([
  "submitted",
  "picking",
  "picked",
  "shipped",
  "delivered",
  "settled",
  "cancelled",
]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderLineSchema = z.object({
  ingredientId: z.string().check(z.minLength(1)),
  packs: z.int().check(z.positive()),
  /** 발주 시점 공급가를 고정해 둠 */
  packPrice: z.int().check(z.nonnegative()),
});
export type OrderLine = z.infer<typeof orderLineSchema>;

export const pickLineSchema = z.object({
  id: z.string().check(z.minLength(1)),
  ingredientId: z.string().check(z.minLength(1)),
  /** 결품이면 null(창고에 없음) */
  lotId: z.nullable(z.string().check(z.minLength(1))),
  location: z.string(),
  expiresOn: z.nullable(isoDateSchema),
  packs: z.int().check(z.nonnegative()),
  /** 아직 담지 않았으면 null */
  pickedPacks: z.nullable(z.int().check(z.nonnegative())),
});
export type PickLine = z.infer<typeof pickLineSchema>;

export const orderEventSchema = z.object({
  status: orderStatusSchema,
  at: z.iso.datetime(),
});

export const orderSchema = z.object({
  id: z.string().check(z.minLength(1)),
  storeId: z.string().check(z.minLength(1)),
  createdAt: z.iso.datetime(),
  serviceDate: isoDateSchema,
  status: orderStatusSchema,
  lines: z.array(orderLineSchema).check(z.minLength(1)),
  picks: z.array(pickLineSchema),
  history: z.array(orderEventSchema),
  settlementId: z.nullable(z.string()),
});
export type Order = z.infer<typeof orderSchema>;

export const settlementSchema = z.object({
  id: z.string().check(z.minLength(1)),
  storeId: z.string().check(z.minLength(1)),
  orderIds: z.array(z.string().check(z.minLength(1))).check(z.minLength(1)),
  taxableSupply: z.int().check(z.nonnegative()),
  exemptSupply: z.int().check(z.nonnegative()),
  vat: z.int().check(z.nonnegative()),
  total: z.int().check(z.nonnegative()),
  issuedAt: z.iso.datetime(),
  paidAt: z.nullable(z.iso.datetime()),
});
export type Settlement = z.infer<typeof settlementSchema>;

/** 주문 상세 주소의 `?id=` 검색 값(외부 입력). 없거나 너무 길면 빈 문자열 → 화면이 "주문 없음"을 보여 줌 */
export const orderIdSearchSchema = z.object({ id: z.catch(z.string().check(z.maxLength(40)), "") });
