import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"
import { Writable } from "@/types/utility"

export enum ArtifactMode {
  View = "view",
  Edit = "edit",
  Create = "create",
}

export enum ArtifactView {
  List = "list",
  Details = "details",
}

export enum ArtifactStatus {
  Waiting = "WAITING",
  Uploaded = "UPLOADED",
  Failed = "FAILED",
}

export type ArtifactAttributes = {
  filename: string
  filetype: string | null
  filesize: number | null
  platform: string | null
  arch: string | null
  status: ArtifactStatus
  signature: string | null
  checksum: string | null
  metadata: Record<string, unknown>
  created: string
  updated: string
}

export type ArtifactRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments">>
  release: Relationship<Linkage<"releases">>
}

export type Artifact = Resource<
  "artifacts",
  ArtifactAttributes,
  ArtifactRelationships
>

export type ArtifactResponse = APIResponse<Artifact>
export type ArtifactsListResponse = APIResponse<Artifact[]>

export type ArtifactFilters = {
  product?: string
  release?: string
  channel?: string
  filetype?: string
  platform?: string
  arch?: string
  status?: string
}

export const ArtifactAttributeDescriptions: Readonly<
  Record<keyof Writable<ArtifactAttributes>, string>
> = {
  filename: "构件的文件名。",
  filetype: "构件的文件类型。",
  filesize: "构件的文件大小（以字节为单位）。",
  platform: "神器的平台。",
  arch: "构件的架构。",
  status: "构件的状态，指示文件是否已上传。",
  signature: "构件的签名。",
  checksum: "构件的校验和。",
  metadata: "包含构件元数据的对象。",
} as const

export const ArtifactFormFieldDescriptions: Readonly<
  typeof ArtifactAttributeDescriptions & {
    releaseId: string
  }
> = {
  ...ArtifactAttributeDescriptions,
  filename: "构件的文件名。在其所属的版本范围内必须是唯一的。",
  filetype:
    "必须与文件名的扩展名匹配。当文件名不包含扩展名时，文件类型可以是任意字符串，例如bin 或 null。当版本有多个有效扩展名时，例如tar.gz，我们建议在文件类型中包含完整的扩展名。",
  platform: "构件的平台，例如达尔文。",
  arch: "构件的架构，例如amd64。",
  signature:
    "这可以是任意字符串，在 Keygen 外部用于验证目的。例如， Keygen 的 CLI 使用 Ed25519ph 签名，base64 编码，无填充。",
  checksum:
    "这可以是任意字符串，在 Keygen 外部用于验证目的。例如， Keygen 的 CLI 使用 SHA-512 校验和，base64 编码，无填充。",
  metadata:
    "这可以用来存储诸如附加校验和之类的东西，例如SHA-256 和 SHA-512 用于完整性检查，满足特定于引擎的要求，例如需要Python，或者用于笔记。",
  releaseId: "该构件所属的版本。",
}

export const ArtifactCreateFormFieldDescriptions: typeof ArtifactFormFieldDescriptions =
  {
    ...ArtifactFormFieldDescriptions,
  }

export const ArtifactEditFormFieldDescriptions: typeof ArtifactFormFieldDescriptions =
  {
    ...ArtifactFormFieldDescriptions,
  }

export const ArtifactStatusDescriptions: Readonly<
  Record<ArtifactStatus, string>
> = {
  [ArtifactStatus.Waiting]:
    "构件正在等待上传。如果 1 小时内未上传文件，构件将转为“失败”状态，并在 24 小时后自动修剪。",
  [ArtifactStatus.Uploaded]: "构件已成功上传并可用。",
  [ArtifactStatus.Failed]: "构件上传失败，24小时后将被删除。",
} as const

export const ArtifactStatusLabels: Readonly<Record<ArtifactStatus, string>> = {
  [ArtifactStatus.Waiting]: "等待",
  [ArtifactStatus.Uploaded]: "已上传",
  [ArtifactStatus.Failed]: "失败",
} as const

export const ArtifactStatusVariants: Readonly<
  Record<
    ArtifactStatus,
    | "default"
    | "secondary"
    | "destructive"
    | "warning"
    | "success"
    | "outline"
    | "disabled"
  >
> = {
  [ArtifactStatus.Waiting]: "disabled",
  [ArtifactStatus.Uploaded]: "success",
  [ArtifactStatus.Failed]: "destructive",
} as const
