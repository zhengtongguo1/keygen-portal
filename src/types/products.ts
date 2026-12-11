import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"
import type { Permission } from "@/types/users"

export enum ProductErrorCode {
  CodeTaken = "CODE_TAKEN",
}

export enum ProductMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum ProductView {
  List = "list",
  Details = "details",
}

export enum DistributionStrategy {
  Licensed = "LICENSED",
  Open = "OPEN",
  Closed = "CLOSED",
}

export type ProductAttributes = {
  name: string
  code: string
  distributionStrategy: DistributionStrategy
  url: string
  platforms: string[]
  permissions: string[] | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export type ProductRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  policies: Relationship<Linkage<"policies">[]>
  licenses: Relationship<Linkage<"licenses">[]>
  machines: Relationship<Linkage<"machines">[]>
  users: Relationship<Linkage<"users">[]>
  tokens: Relationship<Linkage<"tokens">[]>
}

export type Product = Resource<
  "products",
  ProductAttributes,
  ProductRelationships
>

export type ProductResponse = APIResponse<Product>
export type ProductsListResponse = APIResponse<Product[]>

export const ProductAttributeDescriptions: Readonly<
  Record<keyof Writable<ProductAttributes>, string>
> = {
  name: "便于识别的产品名称。",
  code: "这可用于通过便于识别的标识符来查找产品。",
  distributionStrategy: "版本的分发策略。",
  url: "",
  platforms: "",
  permissions: "产品的权限。",
  metadata: "在产品上存储任意键/值数据，用于记录用途、附加产品信息等。",
} as const

export const ProductFormFieldDescriptions: typeof ProductAttributeDescriptions =
  {
    ...ProductAttributeDescriptions,
  }

export const ProductCreateFormFieldDescriptions: typeof ProductFormFieldDescriptions =
  {
    ...ProductFormFieldDescriptions,
    permissions: "产品的权限。留空以使用默认值。",
  }

export const ProductEditFormFieldDescriptions: typeof ProductFormFieldDescriptions =
  {
    ...ProductFormFieldDescriptions,
  }

export const DistributionStrategyDescriptions: Readonly<
  Record<DistributionStrategy, string>
> = {
  [DistributionStrategy.Licensed]:
    "只有拥有有效许可证的许可用户才能访问版本和版本构件。需要API认证。",
  [DistributionStrategy.Open]:
    "任何人都可以访问版本。无需 API 身份验证，因此对于公共下载、开源项目或免费增值产品来说，这是一个不错的选择。",
  [DistributionStrategy.Closed]:
    "只有管理员可以访问版本。下载链接必须在服务器端生成。需要API认证。",
} as const

export const DistributionStrategyLabels: Readonly<
  Record<DistributionStrategy, string>
> = {
  [DistributionStrategy.Licensed]: "已获得许可",
  [DistributionStrategy.Open]: "打开",
  [DistributionStrategy.Closed]: "关闭",
} as const

export const ProductPermissions: readonly Permission[] = [
  "account.read",
  "arch.read",
  "artifact.create",
  "artifact.delete",
  "artifact.read",
  "artifact.update",
  "channel.read",
  "component.create",
  "component.delete",
  "component.read",
  "component.update",
  "constraint.read",
  "engine.read",
  "entitlement.read",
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
  "key.read",
  "key.create",
  "key.delete",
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
  "license.users.attach",
  "license.users.detach",
  "license.user.update",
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
  "product.read",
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
  "token.generate",
  "token.read",
  "token.regenerate",
  "token.revoke",
  "user.ban",
  "user.create",
  "user.delete",
  "user.group.update",
  "user.read",
  "user.tokens.generate",
  "user.unban",
  "user.update",
  "webhook-endpoint.create",
  "webhook-endpoint.delete",
  "webhook-endpoint.read",
  "webhook-endpoint.update",
  "webhook-event.read",
]

export const KnownPlatforms = ["Windows", "macOS", "Linux", "iOS", "Android"]
