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
  pid: "进程在其所属设备范围内的唯一pid。",
  status: "进程的状态。",
  lastHeartbeat: "进程上次发送心跳 ping 的时间。",
  nextHeartbeat: "进程必须发送心跳 ping 才能保持活动状态的时间。",
  interval: "该进程必须在此时间范围内发送心跳 ping 才能保持活动状态。",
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
  [ProcessStatus.Alive]:
    "进程处于活动状态，并且已在所需的窗口内发送了心跳 ping。",
  [ProcessStatus.Dead]: "进程未在所需的窗口内发送心跳 ping，因此被视为已死亡。",
  [ProcessStatus.Resurrected]:
    "进程之前已死亡，但已发送新的心跳 ping，现在又恢复活动。",
} as const

export const ProcessStatusLabels: Readonly<Record<ProcessStatus, string>> = {
  [ProcessStatus.Alive]: "活着",
  [ProcessStatus.Dead]: "死了",
  [ProcessStatus.Resurrected]: "复活",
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
