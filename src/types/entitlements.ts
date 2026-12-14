import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum EntitlementErrorCode {
  CodeTaken = "CODE_TAKEN",
}

export enum EntitlementMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum EntitlementView {
  List = "list",
  Details = "details",
}

export type EntitlementAttributes = {
  name: string
  code: string
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export type EntitlementRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
}

export type Entitlement = Resource<
  "entitlements",
  EntitlementAttributes,
  EntitlementRelationships
>

export type EntitlementResponse = APIResponse<Entitlement>
export type EntitlementListResponse = APIResponse<Entitlement[]>

export const EntitlementAttributeDescriptions: Readonly<
  Record<keyof Writable<EntitlementAttributes>, string>
> = {
  name: "便于识别的授权项名称。",
  code: "可使用此标识符查找授权项。",
  metadata: "以键值对形式保存授权项的自定义信息。",
} as const

export const EntitlementFormFieldDescriptions: typeof EntitlementAttributeDescriptions =
  {
    ...EntitlementAttributeDescriptions,
  }

export const EntitlementCreateFormFieldDescriptions: typeof EntitlementFormFieldDescriptions =
  {
    ...EntitlementFormFieldDescriptions,
  }

export const EntitlementEditFormFieldDescriptions: typeof EntitlementFormFieldDescriptions =
  {
    ...EntitlementFormFieldDescriptions,
  }
