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
  duration: "许可证有效期（秒）。留空表示永不过期。",
  strict:
    "启用后，如果超出许可证的设备、核心、内存、磁盘或进程限制，许可证将失效。",
  floating: "允许同一许可证在多台设备上使用。仅在严格模式下强制执行此限制。",
  scheme: "用于离线授权的许可证密钥加密或签名方案。",
  requireProductScope: "验证许可证时，必须提供许可证所属的产品 ID。",
  requirePolicyScope: "验证许可证时，必须提供许可证所用的策略 ID。",
  requireMachineScope: "验证许可证时，必须提供已关联的设备 ID。",
  requireFingerprintScope: "验证许可证时，必须提供已关联的设备指纹。",
  requireComponentsScope: "验证许可证时，必须提供已关联的组件 ID。",
  requireUserScope: "验证许可证时，必须提供已关联的用户信息。",
  requireChecksumScope: "验证许可证时，必须提供有权访问的构件的校验和。",
  requireVersionScope: "验证许可证时，必须提供有权访问的版本号。",
  requireCheckIn: "启用后，许可证必须定期签入。逾期未签入将无法通过验证。",
  checkInInterval: "签入间隔的单位，可选天、周、月或年。",
  checkInIntervalCount:
    "请输入 1 到 365 之间的整数。例如，单位选“周”、间隔填 2，表示每两周签入一次。",
  usePool: "从预先设置的密钥池中分配许可证密钥。可通过 Key 资源添加密钥。",
  maxMachines: "每份许可证最多可激活的设备数。",
  maxProcesses: "每份许可证允许同时运行的进程数上限。",
  maxUsers: "每份许可证最多可关联的用户数。",
  maxCores: "每份许可证允许使用的 CPU 核心数上限。",
  maxMemory: "每份许可证允许使用的内存上限（字节）。",
  maxDisk: "每份许可证允许使用的磁盘容量上限（字节）。",
  maxUses: "每份许可证的使用次数上限。您可以自行定义哪些操作计为一次使用。",
  encrypted: "--",
  protected:
    "启用后，用户无法自行创建或管理许可证及关联设备。这些操作须由管理员在服务端完成。",
  requireHeartbeat: "启用后，设备必须持续发送心跳才能通过验证。",
  heartbeatDuration:
    "开启心跳监测后，设备必须在此时间内发送心跳才能保持激活状态。",
  heartbeatCullStrategy: "设备心跳超时后，是保留设备还是自动停用设备。",
  heartbeatResurrectionStrategy:
    "设备心跳超时后，是否允许通过重新发送心跳恢复在线状态。",
  heartbeatBasis: "从创建设备或首次收到心跳时开始计时。",
  machineUniquenessStrategy: "设置设备指纹不得重复的范围。",
  machineMatchingStrategy: "许可证验证期间提供的设备指纹的匹配策略。",
  componentUniquenessStrategy: "设置组件指纹不得重复的范围。",
  componentMatchingStrategy: "许可证验证期间提供的组件指纹的匹配策略。",
  expirationStrategy: "设置许可证过期后能否通过验证，以及可以访问哪些版本。",
  expirationBasis: "选择从何时开始计算许可证有效期。",
  renewalBasis: "选择从何时开始计算续订后的有效期。",
  renewalStrategy: "是否允许手动续订许可证。",
  transferStrategy: "将许可证转入此策略时，保留还是重置到期时间。",
  authenticationStrategy: "如何允许许可证通过 API 进行身份验证。",
  machineLeasingStrategy: "按许可证或用户分配和统计设备名额。",
  processLeasingStrategy: "按设备、许可证或用户分配和统计进程名额。",
  overageStrategy:
    "设置设备数、CPU 核心数、内存、磁盘容量和进程数允许超出限额的幅度。",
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
    [ExpirationStrategy.MaintainAccess]: "保留访问权限",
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
    [MachineUniquenessStrategy.UniquePerAccount]: "同一账户内唯一",
    [MachineUniquenessStrategy.UniquePerProduct]: "同一产品内唯一",
    [MachineUniquenessStrategy.UniquePerPolicy]: "同一策略内唯一",
    [MachineUniquenessStrategy.UniquePerLicense]: "同一许可证内唯一",
  },
  machineMatchingStrategy: {
    [MachineMatchingStrategy.MatchAny]: "匹配任意一项",
    [MachineMatchingStrategy.MatchTwo]: "匹配两项",
    [MachineMatchingStrategy.MatchMost]: "匹配多数项",
    [MachineMatchingStrategy.MatchAll]: "全部匹配",
  },
  componentUniquenessStrategy: {
    [ComponentUniquenessStrategy.UniquePerAccount]: "同一账户内唯一",
    [ComponentUniquenessStrategy.UniquePerProduct]: "同一产品内唯一",
    [ComponentUniquenessStrategy.UniquePerPolicy]: "同一策略内唯一",
    [ComponentUniquenessStrategy.UniquePerLicense]: "同一许可证内唯一",
    [ComponentUniquenessStrategy.UniquePerMachine]: "同一设备内唯一",
  },
  componentMatchingStrategy: {
    [ComponentMatchingStrategy.MatchAny]: "匹配任意一项",
    [ComponentMatchingStrategy.MatchTwo]: "匹配两项",
    [ComponentMatchingStrategy.MatchMost]: "匹配多数项",
    [ComponentMatchingStrategy.MatchAll]: "全部匹配",
  },
  heartbeatBasis: {
    [HeartbeatBasis.FromCreation]: "从创建时起",
    [HeartbeatBasis.FromFirstPing]: "从首次心跳起",
  },
  heartbeatCullStrategy: {
    [HeartbeatCullStrategy.DeactivateDead]: "停用离线设备",
    [HeartbeatCullStrategy.KeepDead]: "保留离线设备",
  },
  heartbeatResurrectionStrategy: {
    [HeartbeatResurrectionStrategy.NoRevive]: "不允许恢复",
    [HeartbeatResurrectionStrategy.OneMinuteRevive]: "允许在 1 分钟内恢复",
    [HeartbeatResurrectionStrategy.TwoMinuteRevive]: "允许在 2 分钟内恢复",
    [HeartbeatResurrectionStrategy.FiveMinuteRevive]: "允许在 5 分钟内恢复",
    [HeartbeatResurrectionStrategy.TenMinuteRevive]: "允许在 10 分钟内恢复",
    [HeartbeatResurrectionStrategy.FifteenMinuteRevive]: "允许在 15 分钟内恢复",
    [HeartbeatResurrectionStrategy.AlwaysRevive]: "始终允许恢复",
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
    [ExpirationBasis.FromCreation]: "从创建时起",
    [ExpirationBasis.FromFirstValidation]: "从首次验证开始",
    [ExpirationBasis.FromFirstActivation]: "从首次激活开始",
    [ExpirationBasis.FromFirstDownload]: "从首次下载开始",
    [ExpirationBasis.FromFirstUse]: "从首次使用开始",
  },
  renewalBasis: {
    [RenewalBasis.FromExpiry]: "自到期日起",
    [RenewalBasis.FromNow]: "从现在开始",
    [RenewalBasis.FromNowIfExpired]: "已过期时从当前时间算起",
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
  [TimingTemplates.Perpetual]: "永久",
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
  [TimingTemplates.Timed]: "许可证在指定期限后到期。",
  [TimingTemplates.PerpetualFallback]:
    "许可证到期后仍能通过验证，但只能访问到期前版本号。",
  [AccessTemplates.NodeLocked]: "限制每份许可证可激活的设备数量。",
  [AccessTemplates.UserLocked]: "限制每份许可证可关联的用户数量。",
  [MeteredTemplates.ProcessBased]: "限制每份许可证可同时运行的进程数。",
  [MeteredTemplates.LeaseBased]: "设备必须持续发送心跳才能保持激活状态。",
  [MeteredTemplates.FeatureBased]: "根据许可证关联的授权项控制功能访问权限。",
  [MeteredTemplates.UsageBased]: "限制每份许可证的使用次数。",
} as const
