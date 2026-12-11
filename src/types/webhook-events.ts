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
  lastResponseCode:
    "您的 webhook 端点响应 webhook 发送的最后一个 HTTP 响应代码。",
  lastResponseBody:
    "您的 webhook 端点响应 webhook 发送的最后一个 HTTP 响应正文。",
} as const

export const WebhookEventStatusDescriptions: Readonly<
  Record<WebhookEventStatus, string>
> = {
  [WebhookEventStatus.Delivering]: "目前该活动正在交付中。",
  [WebhookEventStatus.Delivered]: "活动已成功举办。",
  [WebhookEventStatus.Failing]: "事件无法交付。",
  [WebhookEventStatus.Failed]: "事件未能交付。",
} as const

export const WebhookEventStatusLabels: Readonly<
  Record<WebhookEventStatus, string>
> = {
  [WebhookEventStatus.Delivering]: "交付",
  [WebhookEventStatus.Delivered]: "已交付",
  [WebhookEventStatus.Failing]: "失败",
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
