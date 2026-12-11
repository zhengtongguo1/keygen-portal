import { type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { Lock } from "lucide-react"

import { PRICING_URL } from "@/lib/url"

import { useCloud } from "@/hooks/use-cloud"

import LockedOverlay from "@/components/locked-overlay"

export default function RequestLogsUpgrade({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const { isCloud } = useCloud()

  const title = isCloud ? "请求日志是 Ent 提供的产品" : "请求日志是 EE 产品"
  const description = isCloud
    ? "检查并审核您账户中的每个 API 请求。升级到 Ent 层以解锁请求日志。"
    : "检查并审核您账户中的每个 API 请求。升级到 Keygen EE 以解锁请求日志。"

  return (
    <LockedOverlay
      className={className}
      icon={<Lock className="size-4" />}
      title={title}
      description={description}
      action={
        <Button size="sm" asChild>
          <a href={PRICING_URL} target="_blank" rel="noreferrer">
            查看定价
          </a>
        </Button>
      }
    >
      {children}
    </LockedOverlay>
  )
}
