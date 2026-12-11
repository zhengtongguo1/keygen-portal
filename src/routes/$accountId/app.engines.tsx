import { createFileRoute } from "@tanstack/react-router"
import * as Page from "@/pages/index"
import { titleHead } from "@/lib/document-title"
import { requirePermission } from "@/lib/permissions"

export const Route = createFileRoute("/$accountId/app/engines")({
  head: titleHead("包管理器"),
  component: () => <Page.App.Engines />,
  beforeLoad: ({ context }) =>
    requirePermission(context.queryClient, "engine.read"),
})
