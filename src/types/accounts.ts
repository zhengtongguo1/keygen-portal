import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"
import { SigningAlgorithm } from "@/types/files"

export type AccountAttributes = {
  name: string
  slug: string
  apiVersion: string
  signatureAlgorithm: SigningAlgorithm
  status: string
  protected: boolean
  created: string
  updated: string
}

export type AccountRelationships = {
  billing: Relationship<Linkage<"billings">>
  plan: Relationship<Linkage<"plans">>
  settings: Relationship<Linkage<"settings">[]>
}

export type Account = Resource<
  "accounts",
  AccountAttributes,
  AccountRelationships
>

export type AccountResponse = APIResponse<Account>

export const AccountAttributeDescriptions: Readonly<
  Record<keyof Writable<AccountAttributes>, string>
> = {
  name: "账户名称。",
  slug: "我们建议您在产品中集成 Keygen 时使用您的账户 ID，而不是账户别名。",
  apiVersion:
    "您账户的固定 API 版本。在更改此设置之前，我们建议首先通过 Keygen -Version 标头测试新的 API 版本。",
  signatureAlgorithm:
    "您账户的默认签名算法，用于在未明确请求算法时对 API 响应、许可证文件、设备文件和新 webhook 端点进行签名。",
  status: "账户的当前状态。",
  protected: "当账户受到保护时，只有管理员才能创建用户、许可证和计算机资源。",
} as const

export const AccountFormFieldDescriptions: Readonly<
  typeof AccountAttributeDescriptions & {
    defaultUserPermissions: string
    defaultLicensePermissions: string
  }
> = {
  ...AccountAttributeDescriptions,
  slug: "请注意：更改您的账户别名可能会破坏使用它的现有集成。",
  apiVersion: "管理您账户的固定 API 版本。",
  signatureAlgorithm:
    "请注意：更改账户的默认签名算法可能会破坏使用当前算法验证签名的现有集成。",
  protected: "当账户受到保护时，只有管理员才能创建用户、许可证和计算机资源。",
  defaultUserPermissions: "为新用户设置的默认权限。更改不具有追溯力。",
  defaultLicensePermissions: "新许可证的默认权限集。更改不具有追溯力。",
} as const

export enum PublicKeyAlgorithm {
  Ed25519 = "ed25519",
  EcdsaP256 = "ecdsa-p256",
  EcdsaP384 = "ecdsa-p384",
  MlDsa87 = "ml-dsa-87",
  Rsa2048 = "rsa-2048",
}

// key pairs for newer algorithms are opt-in, i.e. generated on request
export const OptInPublicKeyAlgorithms: readonly PublicKeyAlgorithm[] = [
  PublicKeyAlgorithm.EcdsaP384,
  PublicKeyAlgorithm.MlDsa87,
] as const

export const SigningAlgorithmPublicKeys: Readonly<
  Record<SigningAlgorithm, PublicKeyAlgorithm>
> = {
  [SigningAlgorithm.Ed25519]: PublicKeyAlgorithm.Ed25519,
  [SigningAlgorithm.EcdsaP256]: PublicKeyAlgorithm.EcdsaP256,
  [SigningAlgorithm.EcdsaP384]: PublicKeyAlgorithm.EcdsaP384,
  [SigningAlgorithm.MlDsa87]: PublicKeyAlgorithm.MlDsa87,
  [SigningAlgorithm.RsaPssSha256]: PublicKeyAlgorithm.Rsa2048,
  [SigningAlgorithm.RsaSha256]: PublicKeyAlgorithm.Rsa2048,
} as const

export type PublicKeyAttributes = {
  algorithm: PublicKeyAlgorithm
  key: string
}

export type PublicKeyRelationships = {
  account: Relationship<Linkage<"accounts">>
}

export type PublicKey = Resource<
  "public-keys",
  PublicKeyAttributes,
  PublicKeyRelationships
>

export type PublicKeyResponse = APIResponse<PublicKey>
export type PublicKeyListResponse = APIResponse<PublicKey[]>

export const PublicKeyLabels: Readonly<Record<PublicKeyAlgorithm, string>> = {
  [PublicKeyAlgorithm.Ed25519]: "Ed25519 128位验证密钥",
  [PublicKeyAlgorithm.EcdsaP256]: "ECDSA P-256 公钥",
  [PublicKeyAlgorithm.EcdsaP384]: "ECDSA P-384 公钥",
  [PublicKeyAlgorithm.MlDsa87]: "ML-DSA-87 公钥",
  [PublicKeyAlgorithm.Rsa2048]: "RSA 2048 位公钥",
} as const

export const PublicKeyDescriptions: Readonly<
  Record<PublicKeyAlgorithm, string>
> = {
  [PublicKeyAlgorithm.Ed25519]:
    "您账户的 Ed25519 验证密钥，用于验证签名的许可证文件、许可证密钥、API 响应和 Webhook。",
  [PublicKeyAlgorithm.EcdsaP256]:
    "您账户的 ECDSA P-256 公钥，用于验证签名的许可证文件、许可证密钥、API 响应和 Webhook。",
  [PublicKeyAlgorithm.EcdsaP384]:
    "您账户的 ECDSA P-384 公钥，用于验证签名的许可证文件、API 响应和 Webhook。不适用于签名的许可证密钥。",
  [PublicKeyAlgorithm.MlDsa87]:
    "您账户的后量子 ML-DSA-87 公钥，用于验证签名的许可证文件、API 响应和 Webhook。不适用于签名的许可证密钥。",
  [PublicKeyAlgorithm.Rsa2048]:
    "您账户的 RSA 2048 位公钥，用于验证签名的许可证文件、许可证密钥、API 响应和 Webhook。",
} as const

export type AccountSettingAttributes = {
  key: string
  value: string[]
  created: string
  updated: string
}

export type AccountSetting = Resource<"settings", AccountSettingAttributes>
export type AccountSettingListResponse = APIResponse<AccountSetting[]>
