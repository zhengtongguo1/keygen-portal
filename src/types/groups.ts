import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum GroupMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum GroupView {
  List = "list",
  Details = "details",
}

export type GroupAttributes = {
  name: string
  maxUsers: number | null
  maxLicenses: number | null
  maxMachines: number | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface GroupInput {
  name?: string
  maxUsers?: number | null
  maxLicenses?: number | null
  maxMachines?: number | null
  metadata?: Record<string, unknown>
}

export type GroupRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  owners: Relationship<Linkage<"users">[]>
  users: Relationship<Linkage<"users">[]>
  licenses: Relationship<Linkage<"licenses">[]>
  machines: Relationship<Linkage<"machines">[]>
}

export type Group = Resource<"groups", GroupAttributes, GroupRelationships>

export type GroupResponse = APIResponse<Group>
export type GroupListResponse = APIResponse<Group[]>

export type GroupOwnerAttributes = {
  created: string
  updated: string
}

export type GroupOwnerRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  group: Relationship<Linkage<"groups">>
  user: Relationship<Linkage<"users">>
}

export type GroupOwner = Resource<
  "group-owners",
  GroupOwnerAttributes,
  GroupOwnerRelationships
>

export type GroupOwnerListResponse = APIResponse<GroupOwner[]>

export const GroupAttributeDescriptions: Readonly<
  Record<keyof Writable<GroupAttributes>, string>
> = {
  name: "便于识别的组名称。",
  maxUsers: "组中可以容纳的最大用户数。",
  maxLicenses: "组中可以包含的最大许可证数。",
  maxMachines: "组中可以包含的最大设备数。",
  metadata: "在组上存储任意键/值数据以用于记录用途、补充组数据等。",
} as const

export const GroupFormFieldDescriptions: Readonly<
  typeof GroupAttributeDescriptions
> = {
  ...GroupAttributeDescriptions,
  maxUsers: "组中可以容纳的最大用户数。留空表示无限制。",
  maxLicenses: "组中可以包含的最大许可证数。留空表示无限制。",
  maxMachines: "组中可以包含的最大设备数。留空表示无限制。",
}

export const GroupCreateFormFieldDescriptions: typeof GroupFormFieldDescriptions =
  {
    ...GroupFormFieldDescriptions,
  }

export const GroupEditFormFieldDescriptions: typeof GroupFormFieldDescriptions =
  {
    ...GroupFormFieldDescriptions,
  }
