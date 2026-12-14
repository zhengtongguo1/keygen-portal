import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum PackageMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum PackageView {
  List = "list",
  Details = "details",
}

export enum PackageEngine {
  PyPI = "pypi",
  Tauri = "tauri",
  RubyGems = "rubygems",
  Npm = "npm",
  OCI = "oci",
  Raw = "raw",
}

export type PackageAttributes = {
  name: string
  key: string
  engine: PackageEngine | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export type PackageRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products">>
}

export type Package = Resource<
  "packages",
  PackageAttributes,
  PackageRelationships
>

export type PackageResponse = APIResponse<Package>
export type PackagesListResponse = APIResponse<Package[]>

export type PackageFilters = {
  product?: string
  engine?: string
}

export const PackageAttributeDescriptions: Readonly<
  Record<keyof Writable<PackageAttributes>, string>
> = {
  name: "便于识别的软件包名称。",
  key: "供程序识别软件包的标识符。",
  engine: "包分发引擎。其中之一：pypi、tauri、rubygems、npm、oci 或 raw。",
  metadata: "以键值对形式保存软件包的自定义信息。",
} as const

export const PackageFormFieldDescriptions: Readonly<
  typeof PackageAttributeDescriptions & {
    product: string
  }
> = {
  ...PackageAttributeDescriptions,
  key: "供程序识别软件包的标识符。同一产品下的标识符必须唯一。",
  product: "该包所属的产品。",
}

export const PackageCreateFormFieldDescriptions: typeof PackageFormFieldDescriptions =
  {
    ...PackageFormFieldDescriptions,
  }

export const PackageEditFormFieldDescriptions: typeof PackageFormFieldDescriptions =
  {
    ...PackageFormFieldDescriptions,
  }

export const PackageEngineDescriptions: Readonly<
  Record<PackageEngine, string>
> = {
  [PackageEngine.PyPI]: "可以通过我们的 PyPI 包 API 构建和安装的 Python 包。",
  [PackageEngine.Tauri]:
    "使用 Tauri 构建的桌面应用程序，通过我们的 Tauri 分发 API 与 Tauri 的本机自动更新程序兼容。",
  [PackageEngine.RubyGems]:
    "可以通过我们的 RubyGems API 构建和安装的 Ruby 包。",
  [PackageEngine.Npm]: "可以通过我们的 npm 包 API 构建和安装的 JavaScript 包。",
  [PackageEngine.OCI]:
    "可以使用我们的 OCI 注册表通过 OCI 兼容工具（例如 Docker CLI）构建和安装容器映像。",
  [PackageEngine.Raw]:
    "其他类型的构件，例如二进制文件、tarball、文本文件、脚本等，可以通过我们的分发 API 下载。",
} as const

export const PackageEngineLabels: Readonly<Record<PackageEngine, string>> = {
  [PackageEngine.PyPI]: "PyPI",
  [PackageEngine.Tauri]: "Tauri",
  [PackageEngine.RubyGems]: "RubyGems",
  [PackageEngine.Npm]: "npm",
  [PackageEngine.OCI]: "OCI",
  [PackageEngine.Raw]: "其他",
} as const
