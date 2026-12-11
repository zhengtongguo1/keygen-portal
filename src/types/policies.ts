import { Writable } from "@/types/utility"
import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"

export enum PolicyMode {
  Create = "create",
  Duplicate = "duplicate",
  Edit = "edit",
  View = "view",
}

export enum PolicyView {
  List = "list",
  Details = "details",
}

export enum CheckInInterval {
  Day = "day",
  Week = "week",
  Month = "month",
  Year = "year",
}
export enum AuthenticationStrategy {
  Token = "TOKEN",
  License = "LICENSE",
  Mixed = "MIXED",
  None = "NONE",
}
export enum ExpirationStrategy {
  RestrictAccess = "RESTRICT_ACCESS",
  RevokeAccess = "REVOKE_ACCESS",
  MaintainAccess = "MAINTAIN_ACCESS",
  AllowAccess = "ALLOW_ACCESS",
}
export enum OverageStrategy {
  NoOverage = "NO_OVERAGE",
  AlwaysAllowOverage = "ALWAYS_ALLOW_OVERAGE",
  Allow125xOverage = "ALLOW_1_25X_OVERAGE",
  Allow15xOverage = "ALLOW_1_5X_OVERAGE",
  Allow2xOverage = "ALLOW_2X_OVERAGE",
}
export enum MachineUniquenessStrategy {
  UniquePerAccount = "UNIQUE_PER_ACCOUNT",
  UniquePerProduct = "UNIQUE_PER_PRODUCT",
  UniquePerPolicy = "UNIQUE_PER_POLICY",
  UniquePerLicense = "UNIQUE_PER_LICENSE",
}
export enum MachineMatchingStrategy {
  MatchAny = "MATCH_ANY",
  MatchTwo = "MATCH_TWO",
  MatchMost = "MATCH_MOST",
  MatchAll = "MATCH_ALL",
}
export enum ComponentUniquenessStrategy {
  UniquePerAccount = "UNIQUE_PER_ACCOUNT",
  UniquePerProduct = "UNIQUE_PER_PRODUCT",
  UniquePerPolicy = "UNIQUE_PER_POLICY",
  UniquePerLicense = "UNIQUE_PER_LICENSE",
  UniquePerMachine = "UNIQUE_PER_MACHINE",
}
export enum ComponentMatchingStrategy {
  MatchAny = "MATCH_ANY",
  MatchTwo = "MATCH_TWO",
  MatchMost = "MATCH_MOST",
  MatchAll = "MATCH_ALL",
}
export enum HeartbeatBasis {
  FromCreation = "FROM_CREATION",
  FromFirstPing = "FROM_FIRST_PING",
}
export enum HeartbeatCullStrategy {
  DeactivateDead = "DEACTIVATE_DEAD",
  KeepDead = "KEEP_DEAD",
}
export enum HeartbeatResurrectionStrategy {
  NoRevive = "NO_REVIVE",
  OneMinuteRevive = "1_MINUTE_REVIVE",
  TwoMinuteRevive = "2_MINUTE_REVIVE",
  FiveMinuteRevive = "5_MINUTE_REVIVE",
  TenMinuteRevive = "10_MINUTE_REVIVE",
  FifteenMinuteRevive = "15_MINUTE_REVIVE",
  AlwaysRevive = "ALWAYS_REVIVE",
}
export enum MachineLeasingStrategy {
  PerLicense = "PER_LICENSE",
  PerUser = "PER_USER",
}
export enum ProcessLeasingStrategy {
  PerMachine = "PER_MACHINE",
  PerLicense = "PER_LICENSE",
  PerUser = "PER_USER",
}
export enum ExpirationBasis {
  FromCreation = "FROM_CREATION",
  FromFirstValidation = "FROM_FIRST_VALIDATION",
  FromFirstActivation = "FROM_FIRST_ACTIVATION",
  FromFirstDownload = "FROM_FIRST_DOWNLOAD",
  FromFirstUse = "FROM_FIRST_USE",
}
export enum RenewalBasis {
  FromExpiry = "FROM_EXPIRY",
  FromNow = "FROM_NOW",
  FromNowIfExpired = "FROM_NOW_IF_EXPIRED",
}
export enum RenewalStrategy {
  ManualRenew = "MANUAL_RENEW",
  NoRenew = "NO_RENEW",
}
export enum TransferStrategy {
  KeepExpiry = "KEEP_EXPIRY",
  ResetExpiry = "RESET_EXPIRY",
}

export enum Scheme {
  Ed25519Sign = "ED25519_SIGN",
  EcdsaP256Sign = "ECDSA_P256_SIGN",
  Rsa2048Pkcs1PssSignV2 = "RSA_2048_PKCS1_PSS_SIGN_V2",
  Rsa2048Pkcs1SignV2 = "RSA_2048_PKCS1_SIGN_V2",
  Rsa2048JwtRs256 = "RSA_2048_JWT_RS256",
  Rsa2048Pkcs1Encrypt = "RSA_2048_PKCS1_ENCRYPT",
  Rsa2048Pkcs1PssSign = "RSA_2048_PKCS1_PSS_SIGN",
  Rsa2048Pkcs1Sign = "RSA_2048_PKCS1_SIGN",
}

export const isScheme = (value: string | null | undefined): value is Scheme =>
  value != null && (Object.values(Scheme) as string[]).includes(value)

export const SchemeDeprecated: Readonly<Record<Scheme, boolean>> = {
  [Scheme.Ed25519Sign]: false,
  [Scheme.EcdsaP256Sign]: false,
  [Scheme.Rsa2048Pkcs1PssSignV2]: false,
  [Scheme.Rsa2048Pkcs1SignV2]: false,
  [Scheme.Rsa2048JwtRs256]: false,
  [Scheme.Rsa2048Pkcs1Encrypt]: false,
  [Scheme.Rsa2048Pkcs1PssSign]: true,
  [Scheme.Rsa2048Pkcs1Sign]: true,
}

export type PolicyAttributes = {
  name: string
  duration: number | null
  strict: boolean
  floating: boolean
  scheme: string | null

  requireProductScope: boolean
  requirePolicyScope: boolean
  requireMachineScope: boolean
  requireFingerprintScope: boolean
  requireComponentsScope: boolean
  requireUserScope: boolean
  requireChecksumScope: boolean
  requireVersionScope: boolean

  requireCheckIn: boolean
  checkInInterval: CheckInInterval | null
  checkInIntervalCount: number | null

  usePool: boolean
  maxMachines: number | null
  maxProcesses: number | null
  maxUsers: number | null
  maxCores: number | null
  maxMemory: number | null
  maxDisk: number | null
  maxUses: number | null

  encrypted: boolean
  protected: boolean

  requireHeartbeat: boolean
  heartbeatDuration: number | null
  heartbeatCullStrategy: HeartbeatCullStrategy | null
  heartbeatResurrectionStrategy: HeartbeatResurrectionStrategy | null
  heartbeatBasis: HeartbeatBasis | null

  machineUniquenessStrategy: MachineUniquenessStrategy | null
  machineMatchingStrategy: MachineMatchingStrategy | null
  componentUniquenessStrategy: ComponentUniquenessStrategy | null
  componentMatchingStrategy: ComponentMatchingStrategy | null

  expirationStrategy: ExpirationStrategy | null
  expirationBasis: ExpirationBasis | null
  renewalBasis: RenewalBasis | null
  renewalStrategy: RenewalStrategy | null
  transferStrategy: TransferStrategy | null

  authenticationStrategy: AuthenticationStrategy | null
  machineLeasingStrategy: MachineLeasingStrategy | null
  processLeasingStrategy: ProcessLeasingStrategy | null
  overageStrategy: OverageStrategy | null

  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface PolicyInput {
  name: string
  duration?: number | null
  expirationStrategy?: ExpirationStrategy | null
  expirationBasis?: ExpirationBasis | null
  renewalBasis?: RenewalBasis | null
  renewalStrategy?: RenewalStrategy | null
  transferStrategy?: TransferStrategy | null

  strict?: boolean
  floating?: boolean
  protected?: boolean
  usePool?: boolean
  scheme?: string | null
  encrypted?: boolean

  requireCheckIn?: boolean
  checkInInterval?: CheckInInterval | null
  checkInIntervalCount?: number | null

  requireProductScope?: boolean
  requirePolicyScope?: boolean
  requireMachineScope?: boolean
  requireFingerprintScope?: boolean
  requireComponentsScope?: boolean
  requireUserScope?: boolean
  requireChecksumScope?: boolean
  requireVersionScope?: boolean

  maxMachines?: number | null
  maxProcesses?: number | null
  maxUsers?: number | null
  maxCores?: number | null
  maxMemory?: number | null
  maxDisk?: number | null
  maxUses?: number | null

  requireHeartbeat?: boolean
  heartbeatDuration?: number | null
  heartbeatBasis?: HeartbeatBasis | null
  heartbeatCullStrategy?: HeartbeatCullStrategy | null
  heartbeatResurrectionStrategy?: HeartbeatResurrectionStrategy | null

  machineUniquenessStrategy?: MachineUniquenessStrategy | null
  machineMatchingStrategy?: MachineMatchingStrategy | null
  componentUniquenessStrategy?: ComponentUniquenessStrategy | null
  componentMatchingStrategy?: ComponentMatchingStrategy | null
  machineLeasingStrategy?: MachineLeasingStrategy | null
  processLeasingStrategy?: ProcessLeasingStrategy | null
  overageStrategy?: OverageStrategy | null

  authenticationStrategy?: AuthenticationStrategy | null

  metadata?: Record<string, unknown>
}

export type PolicyRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  pool: Relationship<Linkage<"pools"> | null>
  licenses: Relationship<Linkage<"licenses">[]>
  entitlements: Relationship<Linkage<"entitlements">[]>
}

export type Policy = Resource<"policies", PolicyAttributes, PolicyRelationships>
export type PolicyResponse = APIResponse<Policy>
export type PoliciesListResponse = APIResponse<Policy[]>

export type PolicyFilters = {
  product?: string
}

export const PolicyAttributeDescriptions: Readonly<
  Record<keyof Writable<PolicyAttributes>, string>
> = {
  name: "便于识别的策略名称。",
  duration:
    "持续时间（以秒为单位）。当此项为空时，实施此策略的许可证不会过期。",
  strict:
    "启用后，如果超出许可证的设备、核心、内存、磁盘或进程限制，许可证将失效。",
  floating:
    "启用后，许可证在多台计算机上有效。除非策略很严格，否则不会强制执行。",
  scheme: "许可证密钥上使用的加密/签名方案。可用于实施离线许可。",
  requireProductScope:
    "启用后，验证实施该策略的许可证将需要一个通过其标识符 (UUID) 与许可证的产品关系相匹配的产品 ID 范围。",
  requirePolicyScope:
    "启用后，验证实施策略的许可证将需要一个策略 ID 范围，该范围通过其标识符 (UUID) 与许可证的策略关系相匹配。",
  requireMachineScope:
    "启用后，验证实施该策略的许可证将需要一个计算机 ID 范围，该范围通过其标识符 (UUID) 与至少 1 个许可证的计算机关系相匹配。",
  requireFingerprintScope:
    "启用后，验证实施该策略的许可证将需要一个指纹 ID 范围，该范围通过其标识符 (UUID) 与至少 1 个许可证的指纹关系相匹配。",
  requireComponentsScope:
    "启用后，验证实施该策略的许可证将需要一个组件 ID 范围，该范围通过其标识符 (UUID) 与至少 1 个许可证的组件关系相匹配。",
  requireUserScope:
    "启用后，验证实施该策略的许可证将需要与许可证的用户关系匹配的用户范围。",
  requireChecksumScope:
    "启用后，验证实施该策略的许可证将需要与可访问构件匹配的校验和范围。",
  requireVersionScope:
    "启用后，验证实施该策略的许可证将需要与可访问版本匹配的版本范围。",
  requireCheckIn:
    "启用后，实施该策略的许可证将需要按预定义的时间间隔签入才能继续通过验证，即如果许可证错过签入，它将失效。",
  checkInInterval: "一天、一周、一月或一年之一。许可证应签入的频率。",
  checkInIntervalCount:
    "每次所需签到之间的间隔数（在签到间隔属性中指定）。例如，checkInInterval=week 和 checkInIntervalCount=2 要求每 2 周签入一次。必须是 1 到 365 之间的数字（含 1 和 365）。",
  usePool:
    "是否从有限的预先确定的密钥池中提取许可证密钥。键通过“Key”资源填充。",
  maxMachines: "实施该策略的许可证可以激活的最大设备数量。",
  maxProcesses: "实施该策略的许可证可以产生的最大设备进程数。",
  maxUsers: "实施策略的许可证可以附加的最大用户数。",
  maxCores: "实施该策略的许可证可以激活的最大设备 CPU 核心数。",
  maxMemory: "实施该策略的许可证可以激活的最大设备内存量（以字节为单位）。",
  maxDisk: "实施该策略的许可证可以激活的最大设备磁盘量（以字节为单位）。",
  maxUses:
    "实施该策略的许可证可以拥有的记录使用的最大数量（“使用”的构成由您决定）。",
  encrypted: "--",
  protected:
    "受保护的策略不允许用户创建和管理自己的许可证和关联的计算机。当受到保护时，所有资源管理都必须由管理员在服务器端完成。",
  requireHeartbeat:
    "启用后，设备将需要启动并保持心跳，否则它们将无法通过验证。",
  heartbeatDuration:
    "当设备心跳监视器处于活动状态时，设备必须在此时间范围内发送心跳 ping 才能保持激活状态。",
  heartbeatCullStrategy: "如何处理心跳停止的设备，即保持或自动激活。",
  heartbeatResurrectionStrategy: "死亡的设备是否可以在死亡后不久复活。",
  heartbeatBasis: "导致设备心跳被设置的事件，例如关于创作。",
  machineUniquenessStrategy:
    "设备指纹的唯一性验证策略。利用这一点可以防止在各种范围内重复指纹。",
  machineMatchingStrategy: "许可证验证期间提供的设备指纹的匹配策略。",
  componentUniquenessStrategy:
    "组件指纹的唯一性验证策略。利用这一点可以防止在各种范围内重复指纹。",
  componentMatchingStrategy: "许可证验证期间提供的组件指纹的匹配策略。",
  expirationStrategy: "许可证验证和释放访问期间过期许可证的策略。",
  expirationBasis: "导致许可证过期的事件，例如关于创作。",
  renewalBasis: "导致许可证初始到期的事件，例如关于创作。",
  renewalStrategy:
    "实施策略的许可证续订策略，即许可证是否可以手动续订或根本无法续订。",
  transferStrategy: "将许可证转移到此策略时使用的策略。",
  authenticationStrategy: "如何允许许可证通过 API 进行身份验证。",
  machineLeasingStrategy: "该策略用于租赁和数量机。",
  processLeasingStrategy: "该策略用于租赁和数量设备流程。",
  overageStrategy:
    "用于许可证超额限额的策略，影响最大设备数、最大核心数、最大内存、最大磁盘和最大进程数。",
  metadata: "在策略上存储任意键值数据，用于记录用途、附加规则等。",
} as const

export const PolicyFormFieldDescriptions: Readonly<
  typeof PolicyAttributeDescriptions & { product: string }
> = {
  ...PolicyAttributeDescriptions,
  product: "该策略所属的产品。",
}

export const PolicyCreateFormFieldDescriptions: typeof PolicyFormFieldDescriptions =
  {
    ...PolicyFormFieldDescriptions,
  }

export const PolicyEditFormFieldDescriptions: typeof PolicyFormFieldDescriptions =
  {
    ...PolicyFormFieldDescriptions,
  }

export const PolicyOptionLabels = {
  checkInInterval: {
    [CheckInInterval.Day]: "每日",
    [CheckInInterval.Week]: "每周",
    [CheckInInterval.Month]: "每月",
    [CheckInInterval.Year]: "每年",
  },
  authenticationStrategy: {
    [AuthenticationStrategy.Token]: "令牌",
    [AuthenticationStrategy.License]: "许可证",
    [AuthenticationStrategy.Mixed]: "混合",
    [AuthenticationStrategy.None]: "无",
  },
  expirationStrategy: {
    [ExpirationStrategy.RestrictAccess]: "限制访问",
    [ExpirationStrategy.RevokeAccess]: "撤销访问权限",
    [ExpirationStrategy.MaintainAccess]: "维护访问权限",
    [ExpirationStrategy.AllowAccess]: "允许访问",
  },
  overageStrategy: {
    [OverageStrategy.NoOverage]: "无超额",
    [OverageStrategy.AlwaysAllowOverage]: "始终允许超额",
    [OverageStrategy.Allow125xOverage]: "允许 1.25 倍超额",
    [OverageStrategy.Allow15xOverage]: "允许 1.5 倍超额",
    [OverageStrategy.Allow2xOverage]: "允许 2 倍超额",
  },
  machineUniquenessStrategy: {
    [MachineUniquenessStrategy.UniquePerAccount]: "每个账户唯一",
    [MachineUniquenessStrategy.UniquePerProduct]: "每个产品都是独一无二的",
    [MachineUniquenessStrategy.UniquePerPolicy]: "每份策略独特",
    [MachineUniquenessStrategy.UniquePerLicense]: "每个许可证都是唯一的",
  },
  machineMatchingStrategy: {
    [MachineMatchingStrategy.MatchAny]: "匹配任意",
    [MachineMatchingStrategy.MatchTwo]: "比赛二",
    [MachineMatchingStrategy.MatchMost]: "最匹配",
    [MachineMatchingStrategy.MatchAll]: "全部匹配",
  },
  componentUniquenessStrategy: {
    [ComponentUniquenessStrategy.UniquePerAccount]: "每个账户唯一",
    [ComponentUniquenessStrategy.UniquePerProduct]: "每个产品都是独一无二的",
    [ComponentUniquenessStrategy.UniquePerPolicy]: "每份策略独特",
    [ComponentUniquenessStrategy.UniquePerLicense]: "每个许可证都是唯一的",
    [ComponentUniquenessStrategy.UniquePerMachine]: "每台设备独特",
  },
  componentMatchingStrategy: {
    [ComponentMatchingStrategy.MatchAny]: "匹配任意",
    [ComponentMatchingStrategy.MatchTwo]: "比赛二",
    [ComponentMatchingStrategy.MatchMost]: "最匹配",
    [ComponentMatchingStrategy.MatchAll]: "全部匹配",
  },
  heartbeatBasis: {
    [HeartbeatBasis.FromCreation]: "从创造",
    [HeartbeatBasis.FromFirstPing]: "从第一次平",
  },
  heartbeatCullStrategy: {
    [HeartbeatCullStrategy.DeactivateDead]: "停用死亡",
    [HeartbeatCullStrategy.KeepDead]: "保持死亡",
  },
  heartbeatResurrectionStrategy: {
    [HeartbeatResurrectionStrategy.NoRevive]: "没有复活",
    [HeartbeatResurrectionStrategy.OneMinuteRevive]: "1 分钟复活",
    [HeartbeatResurrectionStrategy.TwoMinuteRevive]: "2 分钟复活",
    [HeartbeatResurrectionStrategy.FiveMinuteRevive]: "5 分钟恢复活力",
    [HeartbeatResurrectionStrategy.TenMinuteRevive]: "10 分钟恢复活力",
    [HeartbeatResurrectionStrategy.FifteenMinuteRevive]: "15 分钟恢复活力",
    [HeartbeatResurrectionStrategy.AlwaysRevive]: "永远复活",
  },
  machineLeasingStrategy: {
    [MachineLeasingStrategy.PerLicense]: "每个许可证",
    [MachineLeasingStrategy.PerUser]: "每个用户",
  },
  processLeasingStrategy: {
    [ProcessLeasingStrategy.PerMachine]: "每台设备",
    [ProcessLeasingStrategy.PerLicense]: "每个许可证",
    [ProcessLeasingStrategy.PerUser]: "每个用户",
  },
  expirationBasis: {
    [ExpirationBasis.FromCreation]: "从创造",
    [ExpirationBasis.FromFirstValidation]: "从第一次验证开始",
    [ExpirationBasis.FromFirstActivation]: "从第一次激活开始",
    [ExpirationBasis.FromFirstDownload]: "从第一次下载开始",
    [ExpirationBasis.FromFirstUse]: "从第一次使用开始",
  },
  renewalBasis: {
    [RenewalBasis.FromExpiry]: "自到期日起",
    [RenewalBasis.FromNow]: "从现在开始",
    [RenewalBasis.FromNowIfExpired]: "从现在开始如果过期",
  },
  renewalStrategy: {
    [RenewalStrategy.ManualRenew]: "手动续订",
    [RenewalStrategy.NoRenew]: "不续订",
  },
  transferStrategy: {
    [TransferStrategy.KeepExpiry]: "保留有效期",
    [TransferStrategy.ResetExpiry]: "重置到期时间",
  },
  scheme: {
    [Scheme.Ed25519Sign]: "Ed25519",
    [Scheme.EcdsaP256Sign]: "ECDSA P-256",
    [Scheme.Rsa2048Pkcs1PssSignV2]: "RSA 2048 PKCS1 PSS v2",
    [Scheme.Rsa2048Pkcs1SignV2]: "RSA 2048 PKCS1 v2",
    [Scheme.Rsa2048JwtRs256]: "RSA 2048 JWT RS256",
    [Scheme.Rsa2048Pkcs1Encrypt]: "RSA 2048 PKCS1 加密",
    [Scheme.Rsa2048Pkcs1PssSign]: "RSA 2048 PKCS1 PSS",
    [Scheme.Rsa2048Pkcs1Sign]: "RSA 2048 PKCS1",
  },
} as const

export enum TimingTemplates {
  Perpetual = "PERPETUAL",
  Timed = "TIMED",
  PerpetualFallback = "PERPETUAL_FALLBACK",
}
export enum AccessTemplates {
  NodeLocked = "NODE_LOCKED",
  UserLocked = "USER_LOCKED",
}
export enum MeteredTemplates {
  ProcessBased = "PROCESS_BASED",
  LeaseBased = "LEASE_BASED",
  FeatureBased = "FEATURE_BASED",
  UsageBased = "USAGE_BASED",
}

export type PolicyTemplate =
  | TimingTemplates
  | AccessTemplates
  | MeteredTemplates

export const PolicyTemplateLabels: Readonly<Record<PolicyTemplate, string>> = {
  [TimingTemplates.Perpetual]: "永久的",
  [TimingTemplates.Timed]: "定时",
  [TimingTemplates.PerpetualFallback]: "Perpetual-fallback",
  [AccessTemplates.NodeLocked]: "Node-locked",
  [AccessTemplates.UserLocked]: "User-locked",
  [MeteredTemplates.ProcessBased]: "Process-based",
  [MeteredTemplates.LeaseBased]: "Lease-based",
  [MeteredTemplates.FeatureBased]: "Feature-based",
  [MeteredTemplates.UsageBased]: "Usage-based",
} as const

export const PolicyTemplateDescriptions: Readonly<
  Record<PolicyTemplate, string>
> = {
  [TimingTemplates.Perpetual]: "实施此策略的许可证永不过期。",
  [TimingTemplates.Timed]: "实施此策略的许可证将在其有效期结束后过期。",
  [TimingTemplates.PerpetualFallback]:
    "一种定时策略，其许可证在过期后继续通过验证，但只能访问过期前发布的版本。",
  [AccessTemplates.NodeLocked]: "实施此策略的许可证被锁定到有限数量的计算机。",
  [AccessTemplates.UserLocked]: "实施此策略的许可证仅限于有限数量的用户。",
  [MeteredTemplates.ProcessBased]:
    "实施此策略的许可证跟踪有限数量的并发设备进程。",
  [MeteredTemplates.LeaseBased]:
    "设备必须启动并保持心跳才能在此策略下保持有效。",
  [MeteredTemplates.FeatureBased]: "本策略下的访问受到所附权利的限制。",
  [MeteredTemplates.UsageBased]:
    "实施此策略的许可证受到最大记录使用次数的限制。",
} as const
