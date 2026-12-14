import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum ProcessMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum ProcessView {
  List = "list",
  Details = "details",
}

export enum ProcessStatus {
  Alive = "ALIVE",
  Dead = "DEAD",
  Resurrected = "RESURRECTED",
}

export type ProcessAttributes = {
  pid: string
  status: ProcessStatus
  lastHeartbeat: string | null
  nextHeartbeat: string | null
  interval: number | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface ProcessInput {
  pid?: string
  metadata?: Record<string, unknown>
}

export type ProcessRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  license: Relationship<Linkage<"licenses">>
  machine: Relationship<Linkage<"machines">>
}

export type Process = Resource<
  "processes",
  ProcessAttributes,
  ProcessRelationships
>

export type ProcessResponse = APIResponse<Process>
export type ProcessListResponse = APIResponse<Process[]>

export const ProcessAttributeDescriptions: Readonly<
  Record<keyof Writable<ProcessAttributes>, string>
> = {
  pid: "进程 ID（PID），在同一设备上必须唯一。",
  status: "进程的状态。",
  lastHeartbeat: "进程上次发送心跳的时间。",
  nextHeartbeat: "进程下次发送心跳的截止时间。",
  interval: "该进程必须在此时间范围内发送心跳才能保持活动状态。",
  metadata: "在进程上存储任意键/值数据，例如主机名、IP、参数等",
} as const

export const ProcessFormFieldDescriptions: Readonly<
  typeof ProcessAttributeDescriptions & { machine: string }
> = {
  ...ProcessAttributeDescriptions,
  pid: "这可以是任意字符串，但在其所属设备的范围内必须是唯一的。",
  machine: "该进程所属的设备。",
} as const

export const ProcessCreateFormFieldDescriptions: typeof ProcessFormFieldDescriptions =
  {
    ...ProcessFormFieldDescriptions,
  }

export const ProcessEditFormFieldDescriptions: typeof ProcessFormFieldDescriptions =
  {
    ...ProcessFormFieldDescriptions,
  }

export const ProcessStatusDescriptions: Readonly<
  Record<ProcessStatus, string>
> = {
  [ProcessStatus.Alive]: "进程在线，已按时发送心跳。",
  [ProcessStatus.Dead]: "进程未在规定时间内发送心跳。",
  [ProcessStatus.Resurrected]: "进程在超时后重新发送了心跳，现已恢复在线。",
} as const

export const ProcessStatusLabels: Readonly<Record<ProcessStatus, string>> = {
  [ProcessStatus.Alive]: "在线",
  [ProcessStatus.Dead]: "心跳超时",
  [ProcessStatus.Resurrected]: "已恢复",
} as const

export const ProcessStatusVariants: Readonly<
  Record<
    ProcessStatus,
    "default" | "secondary" | "destructive" | "outline" | "disabled"
  >
> = {
  [ProcessStatus.Alive]: "secondary",
  [ProcessStatus.Dead]: "disabled",
  [ProcessStatus.Resurrected]: "secondary",
} as const

export type ProcessFilters = {
  machine?: string
  license?: string
  owner?: string
  user?: string
  product?: string
}
