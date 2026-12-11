import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum ComponentMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum ComponentView {
  List = "list",
  Details = "details",
}

export type ComponentAttributes = {
  fingerprint: string
  name: string | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface ComponentInput {
  fingerprint?: string
  name?: string | null
  metadata?: Record<string, unknown>
}

export type ComponentRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  license: Relationship<Linkage<"licenses">>
  machine: Relationship<Linkage<"machines">>
}

export type Component = Resource<
  "components",
  ComponentAttributes,
  ComponentRelationships
>

export type ComponentResponse = APIResponse<Component>
export type ComponentListResponse = APIResponse<Component[]>

export const ComponentAttributeDescriptions: Readonly<
  Record<keyof Writable<ComponentAttributes>, string>
> = {
  fingerprint: "组件的唯一指纹。",
  name: "便于识别的组件名称。",
  metadata: "在组件上存储任意键/值数据，用于记录用途、权利等。",
} as const

export const ComponentFormFieldDescriptions: Readonly<
  typeof ComponentAttributeDescriptions & { machine: string }
> = {
  ...ComponentAttributeDescriptions,
  fingerprint:
    "组件的独特指纹，例如主板序列号。这可以是任意字符串，但在其所属的计算机范围内或根据策略的组件唯一性策略必须是唯一的。",
  machine: "该组件适用的设备。",
}

export const ComponentCreateFormFieldDescriptions: typeof ComponentFormFieldDescriptions =
  {
    ...ComponentFormFieldDescriptions,
  }

export const ComponentEditFormFieldDescriptions: typeof ComponentFormFieldDescriptions =
  {
    ...ComponentFormFieldDescriptions,
  }

export type ComponentFilters = {
  machine?: string
  license?: string
  owner?: string
  user?: string
  product?: string
}
