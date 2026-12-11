import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum UserErrorCode {
  EmailTaken = "EMAIL_TAKEN",
}

export enum UserMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum UserView {
  List = "list",
  Details = "details",
}

export enum UserStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Banned = "BANNED",
}

export enum UserRole {
  User = "user",
  SupportAgent = "support-agent",
  SalesAgent = "sales-agent",
  Developer = "developer",
  ReadOnly = "read-only",
  Admin = "admin",
}

export type UserAttributes = {
  email: string
  firstName: string | null
  lastName: string | null
  fullName: string | null
  status: UserStatus
  role: UserRole
  permissions: string[] | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export interface UserInput {
  email?: string
  firstName?: string | null
  lastName?: string | null
  role?: UserRole
  permissions?: string[] | null
  metadata?: Record<string, unknown>
}

export type UserRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  group: Relationship<Linkage<"groups"> | null>
  products: Relationship<Linkage<"products">[]>
  licenses: Relationship<Linkage<"licenses">[]>
  machines: Relationship<Linkage<"machines">[]>
  tokens: Relationship<Linkage<"tokens">[]>
  secondFactors: Relationship<Linkage<"second-factors">[]>
}

export type User = Resource<"users", UserAttributes, UserRelationships>

export type UserResponse = APIResponse<User>
export type UserListResponse = APIResponse<User[]>

export const UserAttributeDescriptions: Readonly<
  Record<keyof Writable<UserAttributes>, string>
> = {
  fullName: "用户的全名。",
  firstName: "用户的名字。",
  lastName: "用户的姓氏。",
  email: "用户的电子邮箱地址。在账户内必须是唯一的。",
  status: "用户的状态。",
  role: "用户的角色。",
  permissions: "用户的权限。",
  metadata: "存储用户的任意键/值数据，用于记录用途、权利等。",
} as const

export const UserFormFieldDescriptions: typeof UserAttributeDescriptions & {
  group: string
  password: string
} = {
  ...UserAttributeDescriptions,
  password: "用户的密码。必须至少 8 个字符。对于无密码用户可以设置为 null。",
  group: "用户所属的组。",
}

export const UserPasswordFormFieldDescriptions = {
  oldPassword: "您当前的账户密码。",
  newPassword: "您的新密码。必须至少 8 个字符。",
  confirmPassword: "重新输入您的新密码进行确认。",
} as const

export const UserCreateFormFieldDescriptions: typeof UserFormFieldDescriptions =
  {
    ...UserFormFieldDescriptions,
  }

export const UserEditFormFieldDescriptions: typeof UserFormFieldDescriptions = {
  ...UserFormFieldDescriptions,
  password: "手动更改用户的密码。如果您不想更改密码，请将密码留空。",
}

export const UserStatusDescriptions: Readonly<Record<UserStatus, string>> = {
  [UserStatus.Active]:
    "用户是在过去 90 天内创建的，或者拥有在过去 90 天内创建、验证、签出或签入的许可证。",
  [UserStatus.Inactive]:
    "用户不是在过去 90 天内创建的，或者拥有在过去 90 天内尚未创建、验证、签出或签入的许可证。",
  [UserStatus.Banned]: "用户被禁止并且无法使用 API 进行身份验证。",
} as const

export const UserStatusLabels: Readonly<Record<UserStatus, string>> = {
  [UserStatus.Active]: "有效",
  [UserStatus.Inactive]: "未启用",
  [UserStatus.Banned]: "已封禁",
} as const

export const UserStatusVariants: Readonly<
  Record<
    UserStatus,
    "default" | "secondary" | "destructive" | "outline" | "disabled"
  >
> = {
  [UserStatus.Active]: "secondary",
  [UserStatus.Inactive]: "disabled",
  [UserStatus.Banned]: "destructive",
} as const

export const UserRoleLabels: Readonly<Record<UserRole, string>> = {
  [UserRole.User]: "用户",
  [UserRole.SupportAgent]: "支持代理",
  [UserRole.SalesAgent]: "销售代理",
  [UserRole.Developer]: "开发者",
  [UserRole.ReadOnly]: "Read-only",
  [UserRole.Admin]: "管理员",
} as const

export const UserRoleDescriptions: Readonly<Record<UserRole, string>> = {
  [UserRole.User]:
    "您的一个或多个产品的普通用户。根据账户设置，他们可以有权管理自己的资源，例如许可证和设备。他们无法管理其他用户的资源。",
  [UserRole.SupportAgent]:
    "您的 Keygen 账户的内部管理用户，具有有限的权限子集。支持代理可以读取大多数资源数据，但无法创建、更新或删除资源。",
  [UserRole.SalesAgent]:
    "您的 Keygen 账户的内部管理用户，具有有限的权限子集。销售代理可以读取大多数资源数据，但只能创建、更新和删除特定资源。",
  [UserRole.Developer]:
    "您的 Keygen 账户的内部管理用户，有权管理所有资源，但无法管理账户计费。",
  [UserRole.ReadOnly]:
    "您的 Keygen 账户的内部管理用户，有权读取除账户计费之外的所有资源。",
  [UserRole.Admin]: "您的Keygen账户的内部管理用户，有权管理整个账户。",
} as const

export const ExternalRoles: UserRole[] = [UserRole.User]

export const InternalRoles: UserRole[] = [
  UserRole.Admin,
  UserRole.Developer,
  UserRole.ReadOnly,
  UserRole.SalesAgent,
  UserRole.SupportAgent,
]

export const AllRoles: UserRole[] = [...ExternalRoles, ...InternalRoles]

export type UserFilters = {
  status?: string
  assigned?: boolean
  product?: string
  group?: string
  roles?: string[]
  metadata?: Record<string, string>
}

export const Permissions = [
  "account.analytics.read",
  "account.billing.read",
  "account.billing.update",
  "account.plan.read",
  "account.plan.update",
  "account.read",
  "account.subscription.read",
  "account.subscription.update",
  "account.update",
  "admin.create",
  "admin.delete",
  "admin.invite",
  "admin.read",
  "admin.update",
  "arch.read",
  "artifact.create",
  "artifact.delete",
  "artifact.read",
  "artifact.update",
  "component.create",
  "component.delete",
  "component.read",
  "component.update",
  "channel.read",
  "constraint.read",
  "engine.read",
  "entitlement.create",
  "entitlement.delete",
  "entitlement.read",
  "entitlement.update",
  "environment.create",
  "environment.delete",
  "environment.read",
  "environment.tokens.generate",
  "environment.update",
  "event-log.read",
  "group.create",
  "group.delete",
  "group.licenses.read",
  "group.machines.read",
  "group.owners.attach",
  "group.owners.detach",
  "group.owners.read",
  "group.read",
  "group.update",
  "group.users.read",
  "key.create",
  "key.delete",
  "key.read",
  "key.update",
  "license.check-in",
  "license.check-out",
  "license.create",
  "license.delete",
  "license.entitlements.attach",
  "license.entitlements.detach",
  "license.group.update",
  "license.owner.update",
  "license.policy.update",
  "license.read",
  "license.reinstate",
  "license.renew",
  "license.revoke",
  "license.suspend",
  "license.tokens.generate",
  "license.update",
  "license.usage.decrement",
  "license.usage.increment",
  "license.usage.reset",
  "license.user.update",
  "license.users.attach",
  "license.users.detach",
  "license.validate",
  "machine.check-out",
  "machine.create",
  "machine.delete",
  "machine.group.update",
  "machine.heartbeat.ping",
  "machine.heartbeat.reset",
  "machine.owner.update",
  "machine.proofs.generate",
  "machine.read",
  "machine.update",
  "package.create",
  "package.delete",
  "package.read",
  "package.update",
  "platform.read",
  "policy.create",
  "policy.delete",
  "policy.entitlements.attach",
  "policy.entitlements.detach",
  "policy.pool.pop",
  "policy.read",
  "policy.update",
  "process.create",
  "process.delete",
  "process.heartbeat.ping",
  "process.read",
  "process.update",
  "product.create",
  "product.delete",
  "product.read",
  "product.tokens.generate",
  "product.update",
  "release.constraints.attach",
  "release.constraints.detach",
  "release.create",
  "release.delete",
  "release.download",
  "release.package.update",
  "release.publish",
  "release.read",
  "release.update",
  "release.upgrade",
  "release.upload",
  "release.yank",
  "request-log.read",
  "token.generate",
  "token.read",
  "token.regenerate",
  "token.revoke",
  "user.ban",
  "user.create",
  "user.delete",
  "user.group.update",
  "user.invite",
  "user.password.reset",
  "user.password.update",
  "user.read",
  "user.second-factors.create",
  "user.second-factors.delete",
  "user.second-factors.read",
  "user.second-factors.update",
  "user.tokens.generate",
  "user.unban",
  "user.update",
  "webhook-endpoint.create",
  "webhook-endpoint.delete",
  "webhook-endpoint.read",
  "webhook-endpoint.update",
  "webhook-event.delete",
  "webhook-event.read",
  "webhook-event.retry",
] as const

export type Permission = (typeof Permissions)[number]

export const WildcardPermission = "*"

export const PortalRequiredPermissions: readonly Permission[] = [
  "account.read",
  "user.read",
  "user.password.update",
  "user.password.reset",
  "user.second-factors.create",
  "user.second-factors.delete",
  "user.second-factors.read",
  "user.second-factors.update",
  "token.generate",
  "token.read",
  "token.revoke",
]

export const RequiredPermissionsByRole: Readonly<
  Record<UserRole, readonly Permission[]>
> = {
  [UserRole.Admin]: [...PortalRequiredPermissions, "admin.read"],
  [UserRole.Developer]: PortalRequiredPermissions,
  [UserRole.ReadOnly]: PortalRequiredPermissions,
  [UserRole.SalesAgent]: PortalRequiredPermissions,
  [UserRole.SupportAgent]: PortalRequiredPermissions,
  [UserRole.User]: [],
}

const ReadOnlyPermissions: readonly Permission[] = [
  "account.analytics.read",
  "account.billing.read",
  "account.plan.read",
  "account.read",
  "account.subscription.read",
  "admin.read",
  "arch.read",
  "artifact.read",
  "channel.read",
  "component.read",
  "constraint.read",
  "engine.read",
  "entitlement.read",
  "environment.read",
  "event-log.read",
  "group.licenses.read",
  "group.machines.read",
  "group.owners.read",
  "group.read",
  "group.users.read",
  "key.read",
  "license.read",
  "license.validate",
  "machine.read",
  "package.read",
  "platform.read",
  "policy.read",
  "process.read",
  "product.read",
  "release.download",
  "release.read",
  "release.upgrade",
  "request-log.read",
  "token.generate",
  "token.read",
  "user.password.reset",
  "user.password.update",
  "user.read",
  "user.second-factors.read",
  "webhook-endpoint.read",
  "webhook-event.read",
]

export const UserPermissions: readonly Permission[] = [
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
  "group.licenses.read",
  "group.machines.read",
  "group.owners.read",
  "group.read",
  "group.users.read",
  "license.check-in",
  "license.check-out",
  "license.create",
  "license.delete",
  "license.policy.update",
  "license.read",
  "license.renew",
  "license.revoke",
  "license.usage.increment",
  "license.users.attach",
  "license.users.detach",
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
  "token.generate",
  "token.read",
  "token.regenerate",
  "token.revoke",
  "user.password.reset",
  "user.password.update",
  "user.read",
  "user.second-factors.create",
  "user.second-factors.delete",
  "user.second-factors.read",
  "user.second-factors.update",
  "user.update",
]

// https://github.com/keygen-sh/keygen-api/blob/af351aed20101032348a3c146b6fdca7ece3b814/app/models/user.rb#L106-L115
const LegacyDefaultUserExclusions: ReadonlySet<Permission> = new Set([
  "account.read",
  "license.users.attach",
  "license.users.detach",
  "policy.read",
  "product.read",
])

export const AdminDefaultPermissions: readonly Permission[] = [...Permissions]

// can grow or prune these as needed
export const DeveloperDefaultPermissions: readonly Permission[] = [
  ...AdminDefaultPermissions,
]
export const SupportAgentDefaultPermissions: readonly Permission[] = [
  ...AdminDefaultPermissions,
]
export const SalesAgentDefaultPermissions: readonly Permission[] = [
  ...AdminDefaultPermissions,
]
export const ReadOnlyDefaultPermissions: readonly Permission[] = [
  ...ReadOnlyPermissions,
]
export const UserDefaultPermissions: readonly Permission[] =
  UserPermissions.filter((p) => !LegacyDefaultUserExclusions.has(p))

export const DefaultPermissionsByRole: Readonly<
  Record<UserRole, readonly Permission[]>
> = {
  [UserRole.Admin]: AdminDefaultPermissions,
  [UserRole.Developer]: DeveloperDefaultPermissions,
  [UserRole.ReadOnly]: ReadOnlyDefaultPermissions,
  [UserRole.SalesAgent]: SalesAgentDefaultPermissions,
  [UserRole.SupportAgent]: SupportAgentDefaultPermissions,
  [UserRole.User]: UserDefaultPermissions,
}

export const AllowedPermissionsByRole: Readonly<
  Record<UserRole, readonly Permission[]>
> = {
  [UserRole.Admin]: Permissions,
  [UserRole.Developer]: Permissions,
  [UserRole.ReadOnly]: ReadOnlyPermissions,
  [UserRole.SalesAgent]: Permissions,
  [UserRole.SupportAgent]: Permissions,
  [UserRole.User]: UserPermissions,
}

export const PermissionGroupLabels: Readonly<Record<string, string>> = {
  account: "账户",
  admin: "管理员",
  arch: "架构",
  artifact: "构件",
  channel: "渠道",
  component: "组件",
  constraint: "约束条件",
  engine: "包管理器",
  entitlement: "授权项",
  environment: "环境",
  "event-log": "事件日志",
  group: "分组",
  key: "按键",
  license: "许可证",
  machine: "设备",
  package: "软件包",
  platform: "平台",
  policy: "策略",
  process: "进程",
  product: "产品",
  release: "发布版本",
  "request-log": "请求日志",
  token: "令牌",
  user: "用户",
  "webhook-endpoint": "Webhook 端点",
  "webhook-event": "Webhook 事件",
}

export const PermissionDescriptions: Readonly<Record<Permission, string>> = {
  "account.analytics.read": "查看账户分析和指标。",
  "account.billing.read": "查看账户的账单信息。",
  "account.billing.update": "更新账户的账单信息。",
  "account.plan.read": "查看账户的当前计划。",
  "account.plan.update": "更改账户的计划。",
  "account.read": "查看账户及其公钥。",
  "account.subscription.read": "查看账户的订阅状态。",
  "account.subscription.update": "管理账户的订阅。",
  "account.update": "更新账户设置和信息。",
  "admin.create": "创建新的管理员用户。",
  "admin.delete": "删除管理员用户。",
  "admin.invite": "邀请新管理员加入该账户。",
  "admin.read": "查看账户的管理员用户。",
  "admin.update": "更新管理员用户。",
  "arch.read": "查看账户版本的架构。",
  "artifact.create": "上传新的发布构件。",
  "artifact.delete": "删除发布构件。",
  "artifact.read": "查看和下载发布构件。",
  "artifact.update": "更新发布构件。",
  "component.create": "注册新设备组件。",
  "component.delete": "拆下设备部件。",
  "component.read": "查看设备组件。",
  "component.update": "更新设备组件。",
  "channel.read": "查看账户发布的发布渠道。",
  "constraint.read": "查看版本的权利限制。",
  "engine.read": "查看为账户启用的分发引擎。",
  "entitlement.create": "创建新的权利。",
  "entitlement.delete": "删除权利。",
  "entitlement.read": "查看权利。",
  "entitlement.update": "更新权利。",
  "environment.create": "创建新环境。",
  "environment.delete": "删除环境。",
  "environment.read": "查看环境。",
  "environment.tokens.generate": "为环境生成令牌。",
  "environment.update": "更新环境。",
  "event-log.read": "查看账户的事件日志。",
  "group.create": "创建新组。",
  "group.delete": "删除组。",
  "group.licenses.read": "查看组中的许可证。",
  "group.machines.read": "查看组中的设备。",
  "group.owners.attach": "将所有者添加到组中。",
  "group.owners.detach": "从组中删除所有者。",
  "group.owners.read": "查看群组的所有者。",
  "group.read": "查看组。",
  "group.update": "更新组。",
  "group.users.read": "查看组中的用户。",
  "key.create": "在策略池中创建新密钥。",
  "key.delete": "从策略池中删除密钥。",
  "key.read": "查看策略池中的密钥。",
  "key.update": "更新策略池中的密钥。",
  "license.check-in": "签入需要定期签入的许可证。",
  "license.check-out": "将许可证检出为可移植许可证文件。",
  "license.create": "创建新许可证。",
  "license.delete": "删除许可证。",
  "license.entitlements.attach": "将权利附加到许可证上。",
  "license.entitlements.detach": "将权利与许可证分离。",
  "license.group.update": "更改许可证所属的组。",
  "license.owner.update": "更改许可证的所有者。",
  "license.policy.update": "更改许可证的策略，即转让它。",
  "license.read": "查看许可证。",
  "license.reinstate": "恢复被暂停的许可证。",
  "license.renew": "更新许可证。",
  "license.revoke": "Revoke licenses, permanently deleting them.",
  "license.suspend": "暂停许可证，导致验证失败。",
  "license.tokens.generate": "生成许可证的激活令牌。",
  "license.update": "更新许可证。",
  "license.usage.decrement": "减少许可证的使用数量。",
  "license.usage.increment": "增加许可证的使用数量。",
  "license.usage.reset": "Reset a license's usage count.",
  "license.user.update": "更改许可证的用户、旧所有者关系。",
  "license.users.attach": "将用户附加到许可证。",
  "license.users.detach": "将用户与许可证分离。",
  "license.validate": "验证许可证。",
  "machine.check-out": "将设备作为便携式设备文件检出。",
  "machine.create": "激活新设备以获得许可证。",
  "machine.delete": "停用设备。",
  "machine.group.update": "更改设备所属的组。",
  "machine.heartbeat.ping": "ping 设备的心跳以使其保持活力。",
  "machine.heartbeat.reset": "Reset a machine's heartbeat.",
  "machine.owner.update": "更改设备的所有者。",
  "machine.proofs.generate": "为设备生成加密证明。",
  "machine.read": "查看设备。",
  "machine.update": "更新设备。",
  "package.create": "创建新包。",
  "package.delete": "删除包。",
  "package.read": "查看包。",
  "package.update": "更新包。",
  "platform.read": "查看账户发布的平台。",
  "policy.create": "创建新策略。",
  "policy.delete": "删除策略。",
  "policy.entitlements.attach": "将权利附加到策略中。",
  "policy.entitlements.detach": "将权利与策略分离。",
  "policy.pool.pop": "从策略的有限密钥池中弹出密钥。",
  "policy.read": "查看策略。",
  "policy.update": "更新策略。",
  "process.create": "催生新的设备流程。",
  "process.delete": "杀死设备进程。",
  "process.heartbeat.ping": "对进程的心跳执行 Ping 操作以使其保持活动状态。",
  "process.read": "查看设备进程。",
  "process.update": "更新设备流程。",
  "product.create": "创建新产品。",
  "product.delete": "删除产品。",
  "product.read": "查看产品。",
  "product.tokens.generate": "为产品生成代币。",
  "product.update": "更新产品。",
  "release.constraints.attach": "将权利约束附加到版本。",
  "release.constraints.detach": "从版本中解除授权项关联约束。",
  "release.create": "创建新版本。",
  "release.delete": "删除发布。",
  "release.download": "下载发布构件。",
  "release.package.update": "更改版本所属的包。",
  "release.publish": "发布草稿版本。",
  "release.read": "查看版本。",
  "release.update": "更新版本。",
  "release.upgrade": "检查并下载版本升级。",
  "release.upload": "将构件上传到版本。",
  "release.yank": "Yank 发布了版本。",
  "request-log.read": "查看账户的 API 请求日志。",
  "token.generate": "生成新的代币。",
  "token.read": "查看令牌。",
  "token.regenerate": "重新生成现有令牌。",
  "token.revoke": "撤销令牌。",
  "user.ban": "禁止用户。",
  "user.create": "创建新用户。",
  "user.delete": "删除用户。",
  "user.group.update": "更改用户所属的组。",
  "user.invite": "邀请新用户加入该账户。",
  "user.password.reset": "向用户发送密码重置电子邮件。",
  "user.password.update": "更新用户的密码。",
  "user.read": "查看用户。",
  "user.second-factors.create": "为用户添加第二个因素，即 2FA。",
  "user.second-factors.delete": "删除用户的第二个因素。",
  "user.second-factors.read": "查看用户的第二个因素。",
  "user.second-factors.update": "更新用户的第二因素。",
  "user.tokens.generate": "为用户生成令牌。",
  "user.unban": "取消禁止用户。",
  "user.update": "更新用户。",
  "webhook-endpoint.create": "创建新的 webhook 端点。",
  "webhook-endpoint.delete": "删除 webhook 端点。",
  "webhook-endpoint.read": "查看 webhook 端点。",
  "webhook-endpoint.update": "更新 webhook 端点。",
  "webhook-event.delete": "删除 webhook 事件。",
  "webhook-event.read": "查看 webhook 事件及其交付状态。",
  "webhook-event.retry": "Retry webhook event deliveries.",
}
