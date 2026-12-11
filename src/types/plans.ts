import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export type PlanAttributes = {
  name: string
  price: number | null
  interval: string
  trialDuration: number | null
  maxReqs: number | null
  maxAdmins: number | null
  maxUsers: number | null
  maxLicenses: number | null
  maxProducts: number | null
  maxPolicies: number | null
  maxStorage: number | null
  maxTransfer: number | null
  maxUpload: number | null
  private: boolean
  created: string
  updated: string
}

export type PlanRelationships = {
  account: Relationship<Linkage<"accounts">>
}

export type Plan = Resource<"plans", PlanAttributes, PlanRelationships>

export type PlanResponse = APIResponse<Plan>

export const PlanAttributeDescriptions: Readonly<
  Record<keyof Writable<PlanAttributes>, string>
> = {
  name: "订阅计划的名称。",
  price: "订阅的定期价格，按计划的时间间隔计费。",
  interval: "订阅的计费节奏，例如每月或每年。",
  trialDuration: "计划的免费试用时长（以秒为单位）。",
  maxReqs: "在此计划中，账户每天可以发出的最大 API 请求数。",
  maxAdmins: "该计划中账户可以拥有的最大管理员用户数。",
  maxUsers: "该账户在此计划中可以拥有的最大许可证用户数。",
  maxLicenses: "账户在此计划中可以拥有的最大许可证数量。",
  maxProducts: "该计划中账户可以拥有的最大产品数量。",
  maxPolicies: "账户在此计划中可以拥有的最大策略数量。",
  maxStorage: "账户在此计划中可以使用的最大存储量。",
  maxTransfer: "账户在此计划中可以使用的最大数据传输量。",
  maxUpload: "此计划中每次上传的最大大小。",
  private: "该计划是否是私人的并且在公开列表中隐藏。",
} as const
