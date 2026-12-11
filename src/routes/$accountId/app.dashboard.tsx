import { createFileRoute } from "@tanstack/react-router"
import { titleHead } from "@/lib/document-title"
import * as Page from "@/pages/index"

export const Route = createFileRoute("/$accountId/app/dashboard")({
  head: titleHead("统计指标"),
  component: () => <Page.App.Dashboard />,
})
