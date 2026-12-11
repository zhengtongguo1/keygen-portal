import {
  APIResponse,
  Resource,
  Relationship,
  Linkage,
  APIVersion,
} from "@/types/api"
import { Writable } from "@/types/utility"
import { SigningAlgorithm } from "@/types/files"

export enum WebhookEndpointView {
  List = "list",
  Details = "details",
}

export type WebhookEndpointAttributes = {
  url: string
  subscriptions: string[]
  signatureAlgorithm: SigningAlgorithm
  apiVersion: APIVersion
  created: string
  updated: string
}

export type WebhookEndpointRelationships = {
  account: Relationship<Linkage<"accounts">>
  environment: Relationship<Linkage<"environments"> | null>
  product: Relationship<Linkage<"products"> | null>
}

export type WebhookEndpoint = Resource<
  "webhook-endpoints",
  WebhookEndpointAttributes,
  WebhookEndpointRelationships
>

export type WebhookEndpointResponse = APIResponse<WebhookEndpoint>
export type WebhookEndpointListResponse = APIResponse<WebhookEndpoint[]>

export const WebhookEndpointAttributeDescriptions: Readonly<
  Record<keyof Writable<WebhookEndpointAttributes>, string>
> = {
  url: "webhook 事件传递到的 URL。",
  signatureAlgorithm: "webhook端点的签名算法。",
  subscriptions: "webhook端点订阅的事件类型。",
  apiVersion: "webhook 事件负载格式化的 API 版本。",
} as const

export const WebhookEndpointFormFieldDescriptions: Readonly<
  typeof WebhookEndpointAttributeDescriptions & {
    product: string
  }
> = {
  ...WebhookEndpointAttributeDescriptions,
  url: "事件被分派到的 url。必须使用https协议。必须拥有有效的 SSL 证书。您可以在 URL 中包含用户名和密码，例如  https：//user:pass@example.com /webhooks。",
  product: "可以选择将此端点范围限定为单个产品。",
}

export const WebhookEndpointCreateFormFieldDescriptions: typeof WebhookEndpointFormFieldDescriptions =
  {
    ...WebhookEndpointFormFieldDescriptions,
  }

export const WebhookEndpointEditFormFieldDescriptions: typeof WebhookEndpointFormFieldDescriptions =
  {
    ...WebhookEndpointFormFieldDescriptions,
  }
