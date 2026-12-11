import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum MachineErrorCode {
  MachineLimitExceeded = "MACHINE_LIMIT_EXCEEDED",
}

export enum MachineMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum MachineView {
  List = "list",
  Details = "details",
}

export enum HeartbeatStatus {
  NotStarted = "NOT_STARTED",
  Alive = "ALIVE",
  Dead = "DEAD",
  Resurrected = "RESURRECTED",
}

export type MachineAttributes = {
  fingerprint: string
  name: string | null
  ip: string | null
  hostname: string | null
  platform: string | null
  cores: number | null
  memory: number | null
  disk: number | null
  requireHeartbeat: boolean
  heartbeatStatus: HeartbeatStatus
  heartbeatDuration: number | null
  lastHeartbeat: string | null
  nextHeartbeat: string | null
  lastCheckOut: string | null
  maxProcesses: number | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface MachineInput {
  fingerprint?: string
  name?: string | null
  ip?: string | null
  hostname?: string | null
  platform?: string | null
  cores?: number | null
  memory?: number | null
  disk?: number | null
  metadata?: Record<string, unknown>
}

export type MachineRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  license: Relationship<Linkage<"licenses">>
  owner: Relationship<Linkage<"users"> | null>
  group: Relationship<Linkage<"groups"> | null>
  components: Relationship<Linkage<"components">[]>
  processes: Relationship<Linkage<"processes">[]>
}

export type Machine = Resource<
  "machines",
  MachineAttributes,
  MachineRelationships
>

export type MachineResponse = APIResponse<Machine>
export type MachineListResponse = APIResponse<Machine[]>

export const MachineAttributeDescriptions: Readonly<
  Record<keyof Writable<MachineAttributes>, string>
> = {
  fingerprint: "设备独有的指纹。",
  name: "设备的人类可读名称。",
  ip: "设备的IP。",
  hostname: "设备的主机名。",
  platform: "设备的平台。",
  cores: "设备的 CPU 核心数。",
  memory: "设备的内存量（以字节为单位）。",
  disk: "计算机的磁盘量（以字节为单位）。",
  requireHeartbeat:
    "设备是否需要心跳 ping，即策略需要心跳，或者设备是否有活动的心跳监视器。",
  heartbeatStatus: "设备的心跳状态。",
  heartbeatDuration:
    "设备心跳窗口的持续时间（以秒为单位）。继承自许可证的策略。",
  lastHeartbeat: "设备最后一次发送心跳 ping 的时间。",
  nextHeartbeat: "设备必须发送心跳 ping 才能保持活动状态的时间。",
  lastCheckOut: "设备上次签出的时间。",
  maxProcesses: "设备可以与之关联的最大进程数。继承其许可证。",
  metadata: "在设备上存储任意键/值数据，用于记录用途、权利等。",
} as const

export const MachineFormFieldDescriptions: Readonly<
  typeof MachineAttributeDescriptions & {
    license: string
    group: string
    owner: string
  }
> = {
  ...MachineAttributeDescriptions,
  fingerprint: "这可以是任意字符串，但在其所属的许可证范围内必须是唯一的。",
  license: "设备所使用的许可证。",
  group: "设备所属的组。",
  owner: "拥有设备的用户。",
}

export const MachineCreateFormFieldDescriptions: typeof MachineFormFieldDescriptions =
  {
    ...MachineFormFieldDescriptions,
  }

export const MachineEditFormFieldDescriptions: typeof MachineFormFieldDescriptions =
  {
    ...MachineFormFieldDescriptions,
  }

export type MachineFileAttributes = {
  certificate: string
  algorithm: string
  include: string[]
  ttl: number | null
  expiry: string | null
  issued: string
}

export type MachineFileRelationships = {
  account: Relationship<Linkage<"accounts">>
  machine: Relationship<Linkage<"machines">>
}

export type MachineFile = Resource<
  "machine-files",
  MachineFileAttributes,
  MachineFileRelationships
>

export type MachineFileResponse = APIResponse<MachineFile>

export type MachineFilters = {
  status?: string
  fingerprint?: string
  ip?: string
  hostname?: string
  product?: string
  policy?: string
  license?: string
  owner?: string
  user?: string
  group?: string
  metadata?: Record<string, string>
}
