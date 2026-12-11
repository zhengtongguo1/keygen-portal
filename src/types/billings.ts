import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum BillingState {
  Pending = "pending",
  Trialing = "trialing",
  Subscribed = "subscribed",
  Paused = "paused",
  Canceling = "canceling",
  Canceled = "canceled",
}

export type BillingAttributes = {
  subscriptionStatus: string | null
  subscriptionPeriodStart: string | null
  subscriptionPeriodEnd: string | null
  cardExpiry: string | null
  cardBrand: string | null
  cardLast4: string | null
  state: BillingState
  created: string
  updated: string
}

export type BillingRelationships = {
  account: Relationship<Linkage<"accounts">>
  plan: Relationship<Linkage<"plans">>
}

export type Billing = Resource<
  "billings",
  BillingAttributes,
  BillingRelationships
>

export type BillingResponse = APIResponse<Billing>

export const BillingAttributeDescriptions: Readonly<
  Record<keyof Writable<BillingAttributes>, string>
> = {
  state: "订阅的当前状态。",
  subscriptionStatus: "计费提供商报告的上游订阅状态。",
  subscriptionPeriodStart: "当前订阅计费周期的开始时间。",
  subscriptionPeriodEnd: "当前订阅计费周期结束。",
  cardExpiry: "存档卡的到期日期。",
  cardBrand: "存档卡的品牌。",
  cardLast4: "存档卡的最后四位数字。",
} as const

export const BillingStateLabels: Readonly<Record<BillingState, string>> = {
  [BillingState.Pending]: "待处理",
  [BillingState.Trialing]: "试用",
  [BillingState.Subscribed]: "已订阅",
  [BillingState.Paused]: "已暂停",
  [BillingState.Canceling]: "取消",
  [BillingState.Canceled]: "取消",
} as const

export const BillingStateDescriptions: Readonly<Record<BillingState, string>> =
  {
    [BillingState.Pending]: "订阅正在等待激活。",
    [BillingState.Trialing]: "订阅可免费试用。",
    [BillingState.Subscribed]: "订阅当前处于活动状态。",
    [BillingState.Paused]: "订阅已暂停，在恢复之前不会续订。",
    [BillingState.Canceling]: "订阅已取消，并将在当前计费周期结束时结束。",
    [BillingState.Canceled]: "目前没有活跃的订阅。",
  } as const
