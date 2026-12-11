import { APIResponse, Resource, Relationship, Linkage } from "@/types/api"

export type SessionAttributes = {
  ip: string
  userAgent: string | null
  expiry: string
  lastUsed: string | null
  created: string
  updated: string
}

export type SessionRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment?: Relationship<Linkage<"environments">>
  bearer: Relationship<Linkage<"users"> | Linkage<"licenses">>
}

export type Session = Resource<
  "sessions",
  SessionAttributes,
  SessionRelationships
>

export type SessionResponse = APIResponse<Session>
export type SessionListResponse = APIResponse<Session[]>

export const SessionAttributeDescriptions: Readonly<
  Record<keyof Omit<SessionAttributes, "updated">, string>
> = {
  ip: "创建会话的 IP 地址。",
  userAgent: "创建会话的浏览器的用户代理。",
  expiry: "会话过期时的时间戳。使用过期会话的请求将被拒绝。",
  lastUsed: "上次使用会话的时间戳。",
  created: "创建会话时的时间戳。",
}
