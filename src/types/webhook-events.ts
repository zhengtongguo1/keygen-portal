import {
  APIResponse,
  Resource,
  Relationship,
  Linkage,
  APIVersion,
} from "@/types/api"
import { Writable } from "@/types/utility"
import { EventType } from "@/types/events"

export enum WebhookEventStatus {
  Delivering = "DELIVERING",
  Delivered = "DELIVERED",
  Failing = "FAILING",
  Failed = "FAILED",
}

export enum WebhookEventView {
  List = "list",
  Details = "details",
}

export type WebhookEventAttributes = {
  endpoint: string
  apiVersion: APIVersion
  payload: string | null
  event: EventType
  status: WebhookEventStatus
  lastResponseCode: number | null
  lastResponseBody: string | null
  created: string
  updated: string
}

export type WebhookEventRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
}

export type WebhookEvent = Resource<
  "webhook-events",
  WebhookEventAttributes,
  WebhookEventRelationships
>

export type WebhookEventResponse = APIResponse<WebhookEvent>
export type WebhookEventListResponse = APIResponse<WebhookEvent[]>

export const WebhookEventAttributeDescriptions: Readonly<
  Record<keyof Writable<WebhookEventAttributes>, string>
> = {
  endpoint: "事件将发送到的端点。",
  payload: "序列化 JSON 格式的事件负载。",
  event: "事件类型。",
  status: "事件的当前状态。",
  apiVersion: "webhook 事件负载格式化的 API 版本。",
  lastResponseCode: "Webhook 端点最近一次返回的 HTTP 响应代码。",
  lastResponseBody: "Webhook 端点最近一次返回的 HTTP 响应正文。",
} as const

export const WebhookEventStatusDescriptions: Readonly<
  Record<WebhookEventStatus, string>
> = {
  [WebhookEventStatus.Delivering]: "正在向端点发送事件。",
  [WebhookEventStatus.Delivered]: "事件已成功送达。",
  [WebhookEventStatus.Failing]: "事件暂未送达。",
  [WebhookEventStatus.Failed]: "事件发送失败。",
} as const

export const WebhookEventStatusLabels: Readonly<
  Record<WebhookEventStatus, string>
> = {
  [WebhookEventStatus.Delivering]: "发送中",
  [WebhookEventStatus.Delivered]: "已送达",
  [WebhookEventStatus.Failing]: "暂未送达",
  [WebhookEventStatus.Failed]: "失败",
} as const

export const WebhookEventStatusVariants: Readonly<
  Record<
    WebhookEventStatus,
    "success" | "secondary" | "warning" | "destructive"
  >
> = {
  [WebhookEventStatus.Delivering]: "secondary",
  [WebhookEventStatus.Delivered]: "success",
  [WebhookEventStatus.Failing]: "warning",
  [WebhookEventStatus.Failed]: "destructive",
} as const
