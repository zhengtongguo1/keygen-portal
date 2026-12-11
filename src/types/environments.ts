import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum EnvironmentErrorCode {
  CodeTaken = "CODE_TAKEN",
}

export enum EnvironmentMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum EnvironmentView {
  List = "list",
  Details = "details",
}

export enum IsolationStrategy {
  Isolated = "ISOLATED",
  Shared = "SHARED",
}

export type EnvironmentAttributes = {
  name: string
  code: string
  isolationStrategy: IsolationStrategy
  created: string
  updated: string
}

export type EnvironmentRelationships = {
  account: Relationship<Linkage<"accounts">>
}

export type Environment = Resource<
  "environments",
  EnvironmentAttributes,
  EnvironmentRelationships
>

export type EnvironmentResponse = APIResponse<Environment>
export type EnvironmentsListResponse = APIResponse<Environment[]>

export const EnvironmentAttributeDescriptions: Readonly<
  Record<keyof Writable<EnvironmentAttributes>, string>
> = {
  name: "便于识别的环境名称。",
  code: "环境的唯一代码。该代码不能与任何已存在的环境发生冲突。",
  isolationStrategy: "用于将环境与其他环境隔离的隔离策略。",
} as const

export const EnvironmentFormFieldDescriptions: typeof EnvironmentAttributeDescriptions =
  {
    ...EnvironmentAttributeDescriptions,
  }

export const EnvironmentCreateFormFieldDescriptions: typeof EnvironmentFormFieldDescriptions =
  {
    ...EnvironmentFormFieldDescriptions,
  }

export const EnvironmentEditFormFieldDescriptions: typeof EnvironmentFormFieldDescriptions =
  {
    ...EnvironmentFormFieldDescriptions,
  }

export const IsolationStrategyDescriptions: Readonly<
  Record<IsolationStrategy, string>
> = {
  [IsolationStrategy.Isolated]: "该环境将与其他环境中的所有其他资源隔离。",
  [IsolationStrategy.Shared]:
    "该环境将与全球环境共享。全局环境中的资源将作为只读资源提供。",
} as const

export const IsolationStrategyLabels: Readonly<
  Record<IsolationStrategy, string>
> = {
  [IsolationStrategy.Isolated]: "隔离",
  [IsolationStrategy.Shared]: "共享",
} as const
