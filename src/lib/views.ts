import { linkOptions } from "@tanstack/react-router"

import {
  type LucideIcon,
  Key,
  Home,
  Shield,
  Webhook,
  Package,
  Settings,
} from "lucide-react"

import * as keygen from "@/keygen"

import type { Permission } from "@/types/users"

export enum ViewId {
  Home = "home",
  Licensing = "licensing",
  Distribution = "distribution",
  Webhooks = "webhooks",
  Access = "access",
  Security = "security",
  Settings = "settings",
}

export type ViewRoute = {
  to: string
  label: string
  params: Record<string, unknown>
  requires?: readonly Permission[]
  ee?: boolean
  globalOnly?: boolean
}

export type View = {
  id: ViewId
  label: string
  icon: LucideIcon
  routes: ViewRoute[]
}

export const VIEWS: View[] = [
  {
    id: ViewId.Home,
    label: "主页",
    icon: Home,
    routes: linkOptions([
      {
        to: "/$accountId/app/dashboard",
        label: "统计指标",
        params: { accountId: keygen.config.id },
      },
      {
        to: "/$accountId/app/learn",
        label: "学习指南",
        params: { accountId: keygen.config.id },
        globalOnly: true,
      },
    ]),
  },
  {
    id: ViewId.Licensing,
    label: "许可证管理",
    icon: Key,
    routes: linkOptions([
      {
        to: "/$accountId/app/products",
        label: "产品",
        params: { accountId: keygen.config.id },
        requires: ["product.read"],
      },
      {
        to: "/$accountId/app/entitlements",
        label: "授权项",
        params: { accountId: keygen.config.id },
        requires: ["entitlement.read"],
      },
      {
        to: "/$accountId/app/groups",
        label: "分组",
        params: { accountId: keygen.config.id },
        requires: ["group.read"],
      },
      {
        to: "/$accountId/app/policies",
        label: "策略",
        params: { accountId: keygen.config.id },
        requires: ["policy.read"],
      },
      {
        to: "/$accountId/app/licenses",
        label: "许可证",
        params: { accountId: keygen.config.id },
        requires: ["license.read"],
      },
      {
        to: "/$accountId/app/machines",
        label: "设备",
        params: { accountId: keygen.config.id },
        requires: ["machine.read"],
      },
      {
        to: "/$accountId/app/components",
        label: "组件",
        params: { accountId: keygen.config.id },
        requires: ["component.read"],
      },
      {
        to: "/$accountId/app/processes",
        label: "进程",
        params: { accountId: keygen.config.id },
        requires: ["process.read"],
      },
      {
        to: "/$accountId/app/users",
        label: "用户",
        params: { accountId: keygen.config.id },
        requires: ["user.read"],
      },
    ]),
  },
  {
    id: ViewId.Distribution,
    label: "软件分发",
    icon: Package,
    routes: linkOptions([
      {
        to: "/$accountId/app/packages",
        label: "软件包",
        params: { accountId: keygen.config.id },
        requires: ["package.read"],
      },
      {
        to: "/$accountId/app/releases",
        label: "发布版本",
        params: { accountId: keygen.config.id },
        requires: ["release.read"],
      },
      {
        to: "/$accountId/app/artifacts",
        label: "构件",
        params: { accountId: keygen.config.id },
        requires: ["artifact.read"],
      },
      {
        to: "/$accountId/app/platforms",
        label: "平台",
        params: { accountId: keygen.config.id },
        requires: ["platform.read"],
      },
      {
        to: "/$accountId/app/arches",
        label: "架构",
        params: { accountId: keygen.config.id },
        requires: ["arch.read"],
      },
      {
        to: "/$accountId/app/channels",
        label: "渠道",
        params: { accountId: keygen.config.id },
        requires: ["channel.read"],
      },
      {
        to: "/$accountId/app/engines",
        label: "包管理器",
        params: { accountId: keygen.config.id },
        requires: ["engine.read"],
      },
    ]),
  },
  {
    id: ViewId.Webhooks,
    label: "Webhooks",
    icon: Webhook,
    routes: linkOptions([
      {
        to: "/$accountId/app/webhook-endpoints",
        label: "端点",
        params: { accountId: keygen.config.id },
        requires: ["webhook-endpoint.read"],
      },
      {
        to: "/$accountId/app/webhook-events",
        label: "事件",
        params: { accountId: keygen.config.id },
        requires: ["webhook-event.read"],
      },
    ]),
  },
  {
    id: ViewId.Security,
    label: "安全",
    icon: Shield,
    routes: linkOptions([
      {
        to: "/$accountId/app/tokens",
        label: "令牌",
        params: { accountId: keygen.config.id },
        requires: ["token.read"],
      },
      {
        to: "/$accountId/app/event-logs",
        label: "事件日志",
        params: { accountId: keygen.config.id },
        requires: ["event-log.read"],
      },
      {
        to: "/$accountId/app/request-logs",
        label: "请求日志",
        params: { accountId: keygen.config.id },
        requires: ["request-log.read"],
      },
    ]),
  },
  {
    id: ViewId.Settings,
    label: "设置",
    icon: Settings,
    routes: linkOptions([
      {
        to: "/$accountId/app/general",
        label: "常规",
        params: { accountId: keygen.config.id },
      },
      {
        to: "/$accountId/app/security",
        label: "安全",
        params: { accountId: keygen.config.id },
      },
      {
        to: "/$accountId/app/team",
        label: "团队",
        params: { accountId: keygen.config.id },
        requires: ["admin.read", "user.read"],
      },
      {
        to: "/$accountId/app/permissions",
        label: "权限",
        params: { accountId: keygen.config.id },
        requires: ["account.update"],
        ee: true,
      },
      {
        to: "/$accountId/app/developers",
        label: "开发者",
        params: { accountId: keygen.config.id },
        requires: ["token.read"],
      },
      {
        to: "/$accountId/app/billing",
        label: "账单",
        params: { accountId: keygen.config.id },
        requires: ["account.billing.read"],
      },
    ]),
  },
]

export function viewRouteFor(pathname: string): ViewRoute | null {
  for (const view of VIEWS) {
    for (const route of view.routes) {
      if (route.to.replace("$accountId", keygen.config.id) === pathname) {
        return route
      }
    }
  }
  return null
}
