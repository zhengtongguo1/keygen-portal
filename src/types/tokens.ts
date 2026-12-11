import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export const TokenKinds = [
  "admin-token",
  "user-token",
  "product-token",
  "activation-token",
  "environment-token",
  "developer-token",
  "sales-token",
  "support-token",
  "read-only-token",
] as const

export type TokenKind = (typeof TokenKinds)[number]

export type TokenAttributes = {
  kind: TokenKind
  token?: string
  name?: string | null
  expiry?: string | null
  permissions?: string[] | null
  maxActivations?: number | null
  activations?: number | null
  maxDeactivations?: number | null
  deactivations?: number | null
  created: string
  updated: string
}

export type TokenRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment?: Relationship<Linkage<"environments">>
  bearer?: Relationship<
    | Linkage<"users">
    | Linkage<"products">
    | Linkage<"licenses">
    | Linkage<"environments">
  >
}

export type Token = Resource<"tokens", TokenAttributes, TokenRelationships>

export type TokenResponse = APIResponse<Token>
export type TokensListResponse = APIResponse<Token[]>

export enum TokenBearerType {
  User = "user",
  License = "license",
  Product = "product",
  Environment = "environment",
}

export enum TokenBearerKind {
  Admin = "admin",
  User = "user",
  License = "license",
  Product = "product",
  Environment = "environment",
}

export const TokenBearerKindLabels: Readonly<Record<TokenBearerKind, string>> =
  {
    [TokenBearerKind.Admin]: "管理员",
    [TokenBearerKind.User]: "用户",
    [TokenBearerKind.License]: "许可证",
    [TokenBearerKind.Product]: "产品",
    [TokenBearerKind.Environment]: "环境",
  }

export const TokenBearerKindDescriptions: Readonly<
  Record<TokenBearerKind, string>
> = {
  [TokenBearerKind.Admin]: "使用您的账户权限进行身份验证。",
  [TokenBearerKind.User]: "作为您的用户之一进行身份验证。",
  [TokenBearerKind.License]: "验证为许可证。",
  [TokenBearerKind.Product]: "作为产品进行身份验证，范围仅限于其资源。",
  [TokenBearerKind.Environment]: "作为环境进行身份验证。",
}

export const InternalTokenKinds: readonly TokenKind[] = [
  "admin-token",
  "developer-token",
  "sales-token",
  "support-token",
  "read-only-token",
  "product-token",
  "environment-token",
]

export const TokenKindLabels: Readonly<Record<TokenKind, string>> = {
  "admin-token": "管理员",
  "user-token": "用户",
  "product-token": "产品",
  "activation-token": "许可证",
  "environment-token": "环境",
  "developer-token": "开发者",
  "sales-token": "销售",
  "support-token": "支持",
  "read-only-token": "Read-only",
}

export const TokenKindDescriptions: Readonly<Record<TokenKind, string>> = {
  "admin-token": "以管理员身份进行身份验证，具有完整的账户访问权限。",
  "user-token": "作为您的用户之一进行身份验证。",
  "product-token": "作为产品进行身份验证，范围仅限于其资源。",
  "activation-token": "许可证激活令牌，作为许可证进行身份验证。",
  "environment-token": "作为环境进行身份验证。",
  "developer-token": "作为开发人员进行身份验证，具有除计费之外的管理访问权限。",
  "sales-token": "经认证为销售代理。",
  "support-token": "作为支持代理进行身份验证。",
  "read-only-token": "以只读用户身份进行身份验证。",
}

export const TokenAttributeDescriptions: Readonly<
  Record<keyof Writable<TokenAttributes>, string>
> = {
  kind: "令牌的类型，基于其持有者。",
  token: "令牌的原始令牌。该属性只能在令牌生成后直接读取。",
  name: "令牌的名称（如果有）。",
  expiry: "令牌过期时的时间戳。使用过期令牌的请求将被拒绝。",
  permissions: "令牌的权限。",
  activations: "此令牌已执行的设备激活次数。此属性仅适用于许可证令牌。",
  maxActivations:
    "该令牌可以执行的最大设备激活次数。此属性仅适用于许可证令牌。",
  deactivations: "此令牌已执行的设备停用次数。此属性仅适用于许可证令牌。",
  maxDeactivations:
    "此令牌可以执行的最大设备停用次数。此属性仅适用于许可证令牌。",
}

export const TokenFormFieldDescriptions: Readonly<
  typeof TokenAttributeDescriptions & { bearer: string; bearerKind: string }
> = {
  ...TokenAttributeDescriptions,
  name: "便于识别的令牌名称。",
  bearer: "此令牌所属并作为其进行身份验证的特定资源。",
  bearerKind: "此令牌验证的持有者类型。",
}

export enum TokenRole {
  Admin = "admin",
  User = "user",
  Developer = "developer",
  SalesAgent = "sales_agent",
  SupportAgent = "support_agent",
  ReadOnly = "read_only",
  License = "license",
  Product = "product",
  Environment = "environment",
}

export const TokenRoleLabels: Readonly<Record<TokenRole, string>> = {
  [TokenRole.Admin]: "管理员",
  [TokenRole.User]: "用户",
  [TokenRole.Developer]: "开发者",
  [TokenRole.SalesAgent]: "销售",
  [TokenRole.SupportAgent]: "支持",
  [TokenRole.ReadOnly]: "只读",
  [TokenRole.License]: "许可证",
  [TokenRole.Product]: "产品",
  [TokenRole.Environment]: "环境",
}

export const SubjectTokenRoles: readonly TokenRole[] = [
  TokenRole.User,
  TokenRole.License,
]

export const InternalTokenRoles: readonly TokenRole[] = [
  TokenRole.Admin,
  TokenRole.Developer,
  TokenRole.SalesAgent,
  TokenRole.SupportAgent,
  TokenRole.ReadOnly,
  TokenRole.Product,
  TokenRole.Environment,
]

export const AllTokenRoles: readonly TokenRole[] = [
  TokenRole.Admin,
  TokenRole.User,
  TokenRole.Developer,
  TokenRole.SalesAgent,
  TokenRole.SupportAgent,
  TokenRole.ReadOnly,
  TokenRole.License,
  TokenRole.Product,
  TokenRole.Environment,
]

export type TokenFilters = {
  bearerType?: TokenBearerType
  bearerId?: string
  bearerRoles?: TokenRole[]
  environment?: string
}

export const TokenBearerResourceTypes: Readonly<Record<string, string>> = {
  [TokenBearerKind.User]: "users",
  [TokenBearerKind.License]: "licenses",
  [TokenBearerKind.Product]: "products",
  [TokenBearerKind.Environment]: "environments",
}
