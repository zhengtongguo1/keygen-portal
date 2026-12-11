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
  description: "发布的描述。对于发行说明等很有用。",
  channel: "发布的渠道。以下之一：stable、rc、beta、alpha 或 dev。",
  status:
    "发布的状态。草稿和撤回的版本未列出。以下之一：草稿、已发布或已撤回。",
  tag: "发布的标签，用于查找。",
  version: "发布的版本。",
  semver: "包含解构的键值 semver 组件的对象。",
  metadata:
    "这可以用来存储诸如哈希校验和之类的东西，例如SHA-256 和 SHA-512，用于下载后的完整性验证，或用于发行说明。",
  backdated:
    "发布时间回溯到。这可以用于例如允许在维护访问或限制访问过期策略下的过期许可证访问新的补丁版本。",
  yanked: "当释放被猛拉时。",
} as const

export const ReleaseFormFieldDescriptions: Readonly<
  typeof ReleaseAttributeDescriptions & {
    product: string
    constraints: string
    packages: string
  }
> = {
  ...ReleaseAttributeDescriptions,
  tag: "发布的标签，用于查找。这可以是任意字符串，例如最新或 app@latest，或可重复的内容，例如 MD5 或其他校验和，以防止重复。每个产品和每个包装的该值必须是唯一的。",
  version:
    "发布的版本。这必须是有效的语义版本 (semver) 字符串。请勿包含 v 前缀。每个产品的该值必须是唯一的。该版本可能包括预发布和构建标签。",
  product: "此版本所属的产品。",
  constraints: "限制要求许可证具有一定的权利。",
  packages: "此版本所属的包。",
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
  [ReleaseChannel.Beta]: "贝塔",
  [ReleaseChannel.Alpha]: "阿尔法",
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
  [ReleaseStatus.Draft]: "吃水",
  [ReleaseStatus.Published]: "已发表",
  [ReleaseStatus.Yanked]: "猛拉",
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
