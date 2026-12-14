import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"
import type { Permission } from "@/types/users"

export enum LicenseErrorCode {
  KeyTaken = "KEY_TAKEN",
  KeyInvalid = "KEY_INVALID",
}

export enum LicenseMode {
  View = "view",
  Edit = "edit",
  Create = "create",
  Duplicate = "duplicate",
}

export enum LicenseView {
  List = "list",
  Details = "details",
}

export enum LicenseStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Expiring = "EXPIRING",
  Expired = "EXPIRED",
  Suspended = "SUSPENDED",
  Banned = "BANNED",
}

export type LicenseAttributes = {
  name: string | null
  key: string
  expiry: string | null
  status: LicenseStatus
  uses: number
  suspended: boolean
  protected: boolean
  version: string | null
  maxMachines: number | null
  maxProcesses: number | null
  maxUsers: number | null
  maxCores: number | null
  maxMemory: number | null
  maxDisk: number | null
  maxUses: number | null
  requireHeartbeat: boolean
  requireCheckIn: boolean
  lastValidated: string | null
  lastCheckOut: string | null
  lastCheckIn: string | null
  nextCheckIn: string | null
  permissions: string[] | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface LicenseInput {
  name?: string | null
  key?: string
  expiry?: string | null
  suspended?: boolean
  protected?: boolean
  maxMachines?: number | null
  maxProcesses?: number | null
  maxUsers?: number | null
  maxCores?: number | null
  maxMemory?: number | null
  maxDisk?: number | null
  maxUses?: number | null
  permissions?: string[] | null
  metadata?: Record<string, unknown>
}

export type LicenseRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  policy: Relationship<Linkage<"policies">>
  group: Relationship<Linkage<"groups"> | null>
  owner: Relationship<Linkage<"users"> | null>
  users: Relationship<Linkage<"users">[]>
  machines: Relationship<Linkage<"machines">[]>
  entitlements: Relationship<Linkage<"entitlements">[]>
}

export type License = Resource<
  "licenses",
  LicenseAttributes,
  LicenseRelationships
>

export type LicenseResponse = APIResponse<License>
export type LicenseListResponse = APIResponse<License[]>

export type LicenseValidationMeta = {
  ts: string
  valid: boolean
  detail: string
  code: string
  nonce?: number
  scope?: Record<string, unknown>
}

export type LicenseValidationResponse = APIResponse<
  License | null,
  LicenseValidationMeta
>

export type LicenseValidation = {
  license: License | null
  meta: LicenseValidationMeta
}

export const LicenseAttributeDescriptions: Readonly<
  Record<keyof Writable<LicenseAttributes>, string>
> = {
  name: "便于识别的许可证名称。",
  key: "唯一的许可证密钥。",
  expiry: "许可证到期的时间。",
  status: "许可证的当前状态。是否有效以实际验证结果为准。",
  uses: "许可证已使用的次数。",
  suspended: "许可证是否被暂停。暂停的许可证始终无法通过验证。",
  protected: "启用保护后，只有管理员可以在服务端激活和管理设备。",
  maxMachines: "当前设备数及策略规定的上限。",
  maxCores: "当前CPU 核心数及策略规定的上限。",
  maxMemory: "当前内存用量（字节）及策略规定的上限。",
  maxDisk: "当前磁盘用量（字节）及策略规定的上限。",
  maxProcesses: "当前进程数及策略规定的上限。",
  maxUsers: "当前用户数及策略规定的上限。",
  maxUses: "当前使用次数及策略规定的上限。",
  version: "上次验证许可证时使用的软件版本。",
  requireHeartbeat: "设备是否需要心跳。",
  requireCheckIn: "许可证是否需要按预定义的时间间隔签入才能继续通过验证。",
  lastValidated: "上次验证许可证的时间。",
  lastCheckOut: "上次签出许可证的时间。",
  lastCheckIn: "上次签入许可证的时间。",
  nextCheckIn: "许可证下次签入的截止时间。",
  permissions: "许可证的权限。",
  metadata: "以键值对形式保存许可证的自定义信息。",
} as const

export const LicenseFormFieldDescriptions: Readonly<
  typeof LicenseAttributeDescriptions & {
    owner: string
    users: string
    policy: string
    group: string
  }
> = {
  ...LicenseAttributeDescriptions,
  key: "唯一的许可证密钥。如果留空，密钥将自动生成。",
  expiry: "许可证到期的时间。如果留空，则使用策略的持续时间来计算到期时间。",
  maxMachines: "单独设置此许可证的设备数上限，覆盖策略中的默认值。",
  maxProcesses: "单独设置此许可证的进程数上限，覆盖策略中的默认值。",
  maxUsers: "单独设置此许可证的用户数上限，覆盖策略中的默认值。",
  maxCores: "单独设置此许可证的CPU 核心数上限，覆盖策略中的默认值。",
  maxMemory: "单独设置此许可证的内存用量（字节）上限，覆盖策略中的默认值。",
  maxDisk: "单独设置此许可证的磁盘用量（字节）上限，覆盖策略中的默认值。",
  maxUses: "单独设置此许可证的使用次数上限，覆盖策略中的默认值。",
  owner: "拥有许可证的用户。",
  users: "与许可证关联的用户。",
  policy: "为此许可证实施的策略。",
  group: "许可证所属的分组。",
}

export const LicenseCreateFormFieldDescriptions: typeof LicenseFormFieldDescriptions =
  {
    ...LicenseFormFieldDescriptions,
    group:
      "许可证所属的分组。默认情况下，这是从许可证所有者（如果存在）继承的。",
  }

export const LicenseEditFormFieldDescriptions: typeof LicenseFormFieldDescriptions =
  {
    ...LicenseFormFieldDescriptions,
    policy:
      "更换策略后，后续验证将立即采用新策略。许可证的到期时间可能会随之改变。",
  }

export const LicenseDisabledFormFieldDescriptions: Readonly<
  Partial<Record<keyof LicenseAttributes, string>>
> = {
  maxMachines: "对于具有非浮动策略的许可证，无法覆盖最大设备数。值必须为 1。",
}

export const LicenseStatusDescriptions: Readonly<
  Record<LicenseStatus, string>
> = {
  [LicenseStatus.Active]: "许可证已在过去 90 天内创建、验证、签出或签入。",
  [LicenseStatus.Inactive]: "许可证在过去 90 天内没有任何活动。",
  [LicenseStatus.Expiring]: "许可证将在未来 3 天内到期。",
  [LicenseStatus.Expired]: "许可证已过期。",
  [LicenseStatus.Suspended]: "许可证已被暂停，并且始终无法通过验证。",
  [LicenseStatus.Banned]: "关联的用户已被封禁。",
} as const

export const LicenseStatusLabels: Readonly<Record<LicenseStatus, string>> = {
  [LicenseStatus.Active]: "活跃",
  [LicenseStatus.Inactive]: "不活跃",
  [LicenseStatus.Expiring]: "即将到期",
  [LicenseStatus.Expired]: "已到期",
  [LicenseStatus.Suspended]: "已暂停",
  [LicenseStatus.Banned]: "已封禁",
} as const

export const LicenseStatusVariants: Readonly<
  Record<
    LicenseStatus,
    "default" | "secondary" | "destructive" | "outline" | "disabled"
  >
> = {
  [LicenseStatus.Active]: "secondary",
  [LicenseStatus.Inactive]: "secondary",
  [LicenseStatus.Expiring]: "secondary",
  [LicenseStatus.Expired]: "disabled",
  [LicenseStatus.Suspended]: "destructive",
  [LicenseStatus.Banned]: "destructive",
} as const

export type LicenseFileAttributes = {
  certificate: string
  algorithm: string
  include: string[]
  ttl: number | null
  expiry: string | null
  issued: string
}

export type LicenseFileRelationships = {
  account: Relationship<Linkage<"accounts">>
  license: Relationship<Linkage<"licenses">>
}

export type LicenseFile = Resource<
  "license-files",
  LicenseFileAttributes,
  LicenseFileRelationships
>

export type LicenseFileResponse = APIResponse<LicenseFile>

export type LicenseFilters = {
  status?: string
  expires?: Record<string, string>
  expired?: Record<string, string>
  activity?: Record<string, string>
  unassigned?: boolean
  assigned?: boolean
  activated?: boolean
  activations?: Record<string, number>
  product?: string
  policy?: string
  owner?: string
  user?: string
  group?: string
  machine?: string
  metadata?: Record<string, string>
}

export const LicensePermissions: readonly Permission[] = [
  "account.read",
  "arch.read",
  "artifact.read",
  "channel.read",
  "component.create",
  "component.delete",
  "component.read",
  "component.update",
  "constraint.read",
  "engine.read",
  "entitlement.read",
  "group.owners.read",
  "group.read",
  "license.check-in",
  "license.check-out",
  "license.read",
  "license.usage.increment",
  "license.validate",
  "machine.check-out",
  "machine.create",
  "machine.delete",
  "machine.heartbeat.ping",
  "machine.proofs.generate",
  "machine.read",
  "machine.update",
  "package.read",
  "platform.read",
  "policy.read",
  "process.create",
  "process.delete",
  "process.heartbeat.ping",
  "process.read",
  "process.update",
  "product.read",
  "release.download",
  "release.read",
  "release.upgrade",
  "token.read",
  "token.regenerate",
  "token.revoke",
  "user.read",
]

const LegacyDefaultLicenseExclusions: ReadonlySet<Permission> = new Set([
  "account.read",
  "policy.read",
  "product.read",
  "user.read",
])

export const LicenseDefaultPermissions: readonly Permission[] =
  LicensePermissions.filter((p) => !LegacyDefaultLicenseExclusions.has(p))
