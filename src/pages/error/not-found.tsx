import { Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"

import { useBackNavigateIfDetailsRoute } from "@/hooks/use-back-navigate"

import { getRecentAccounts } from "@/lib/accounts"

import * as keygen from "@/keygen"

import ErrorShell from "@/components/error-shell"
import DocumentTitle from "@/components/document-title"

export default function NotFound() {
  const leaving = useBackNavigateIfDetailsRoute()

  const recentAccounts = getRecentAccounts()
  const slug = keygen.config.id
  const dashboardAccountId = keygen.config.hasFixedAccount
    ? slug
    : (recentAccounts.find((a) => a.id === slug || a.slug === slug)?.id ??
      recentAccounts[0]?.id)

  if (leaving) return null

  return (
    <ErrorShell>
      <DocumentTitle title="找不到页面" />
      <div className="flex flex-col">
        <div className="w-full border-b border-accent p-4">
          <h1 className="font-owners-wide text-xl">404 未找到页面</h1>
        </div>
        <div className="flex flex-col gap-2 p-4">
          <p className="text-content-muted">您访问的页面或资源不存在。</p>
          {keygen.config.supportEmail && (
            <p className="text-xs text-content-subdued">
              如果问题持续出现，请
              <a
                href={`mailto:${keygen.config.supportEmail}`}
                className="text-secondary underline transition-colors duration-200 hover:text-content-loud"
              >
                联系我们
              </a>
              {keygen.config.isCloud
                ? "，由 Keygen 工程师协助处理。"
                : "获取支持。"}
            </p>
          )}
        </div>
        <div className="flex w-full justify-end border-t border-accent p-4">
          {dashboardAccountId ? (
            <Button asChild size="lg" className="w-full md:w-48">
              <Link
                to="/$accountId/app/dashboard"
                params={{ accountId: dashboardAccountId }}
              >
                前往控制台
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full md:w-48">
              <Link to="/">返回首页</Link>
            </Button>
          )}
        </div>
      </div>
    </ErrorShell>
  )
}
