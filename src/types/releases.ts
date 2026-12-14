import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum ReleaseMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum ReleaseView {
  List = "list",
  Details = "details",
}

export enum ReleaseStatus {
  Draft = "DRAFT",
  Published = "PUBLISHED",
  Yanked = "YANKED",
}

export enum ReleaseChannel {
  Stable = "stable",
  Rc = "rc",
  Beta = "beta",
  Alpha = "alpha",
  Dev = "dev",
}

export type Semver = {
  major: number
  minor: number
  patch: number
  prerelease: string | null
  build: string | null
}

export type ReleaseAttributes = {
  name: string | null
  description: string | null
  channel: ReleaseChannel
  status: ReleaseStatus
  tag: string | null
  version: string
  semver: Semver
  metadata: Record<string, unknown>
  created: string
  updated: string
  backdated: string | null
  yanked: string | null
}

export type ReleaseRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
  package: Relationship<Linkage<"packages">>
  constraints: Relationship<Linkage<"constraints">[]>
}

export type Release = Resource<
  "releases",
  ReleaseAttributes,
  ReleaseRelationships
>

export type ReleaseResponse = APIResponse<Release>
export type ReleasesListResponse = APIResponse<Release[]>

export type ReleaseFilters = {
  status?: string
  channel?: string
  product?: string
  package?: string
  engine?: string
  entitlements?: string[]
}

export type ReleaseConstraintRelationships = {
  account: Relationship<Linkage<"accounts">>
  release: Relationship<Linkage<"releases">>
  entitlement: Relationship<Linkage<"entitlements">>
}

export type ReleaseConstraint = Resource<
  "constraints",
  Record<string, never>,
  ReleaseConstraintRelationships
>

export type ReleaseConstraintListResponse = APIResponse<ReleaseConstraint[]>

export const ReleaseAttributeDescriptions: Readonly<
  Record<keyof Writable<ReleaseAttributes>, string>
> = {
  name: "便于识别的版本名称。",
  description: "版本说明，可填写更新内容。",
  channel: "发布渠道，可选值为 stable、rc、beta、alpha 或 dev。",
  status: "版本状态分为草稿、已发布和已撤回。只有已发布的版本会出现在列表中。",
  tag: "用于查找版本的标签。",
  version: "版本号。",
  semver: "按字段列出语义化版本号的各个组成部分。",
  metadata:
    "这可以用来存储诸如哈希校验和之类的东西，例如SHA-256 和 SHA-512，用于下载后的完整性验证，或用于发行说明。",
  backdated:
    "将发布时间设为过去的某个时间。这样，即使许可证已过期，采用保留访问权限或限制访问策略的用户仍可获取相应的补丁版本。",
  yanked: "版本被撤回的时间。",
} as const

export const ReleaseFormFieldDescriptions: Readonly<
  typeof ReleaseAttributeDescriptions & {
    product: string
    constraints: string
    packages: string
  }
> = {
  ...ReleaseAttributeDescriptions,
  tag: "用于查找版本的标签，例如 latest、app@latest 或文件校验和。同一产品和软件包下的标签必须唯一。",
  version:
    "请输入语义化版本号，不要添加 v 前缀。可包含预发布标识和构建信息。同一产品下的版本号必须唯一。",
  product: "此版本所属的产品。",
  constraints: "许可证必须包含指定的授权项才能访问此版本。",
  packages: "此版本所属的软件包。",
}

export const ReleaseCreateFormFieldDescriptions: typeof ReleaseFormFieldDescriptions =
  {
    ...ReleaseFormFieldDescriptions,
  }

export const ReleaseEditFormFieldDescriptions: typeof ReleaseFormFieldDescriptions =
  {
    ...ReleaseFormFieldDescriptions,
  }

export const ReleaseChannelDescriptions: Readonly<
  Record<ReleaseChannel, string>
> = {
  [ReleaseChannel.Stable]: "生产就绪版本。",
  [ReleaseChannel.Rc]: "发布候选者进行最终测试。",
  [ReleaseChannel.Beta]: "Beta 版本用于更广泛的测试。",
  [ReleaseChannel.Alpha]: "Alpha 版本用于早期测试。",
  [ReleaseChannel.Dev]: "供内部使用的开发版本。",
} as const

export const ReleaseChannelLabels: Readonly<Record<ReleaseChannel, string>> = {
  [ReleaseChannel.Stable]: "稳定",
  [ReleaseChannel.Rc]: "RC",
  [ReleaseChannel.Beta]: "Beta",
  [ReleaseChannel.Alpha]: "Alpha",
  [ReleaseChannel.Dev]: "开发者",
} as const

export const ReleaseStatusDescriptions: Readonly<
  Record<ReleaseStatus, string>
> = {
  [ReleaseStatus.Draft]: "发布版本是草案，被许可人尚无法访问。",
  [ReleaseStatus.Published]: "版本已发布并可供被许可人访问。",
  [ReleaseStatus.Yanked]: "版本已被撤回，无法再访问。",
} as const

export const ReleaseStatusLabels: Readonly<Record<ReleaseStatus, string>> = {
  [ReleaseStatus.Draft]: "草稿",
  [ReleaseStatus.Published]: "已发布",
  [ReleaseStatus.Yanked]: "已撤回",
} as const

export const ReleaseStatusVariants: Readonly<
  Record<
    ReleaseStatus,
    "default" | "secondary" | "destructive" | "outline" | "disabled"
  >
> = {
  [ReleaseStatus.Draft]: "secondary",
  [ReleaseStatus.Published]: "secondary",
  [ReleaseStatus.Yanked]: "disabled",
} as const
