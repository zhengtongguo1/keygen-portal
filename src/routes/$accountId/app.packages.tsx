import { createFileRoute } from "@tanstack/react-router"
import * as Page from "@/pages/index"
import { titleHead } from "@/lib/document-title"
import { requirePermission } from "@/lib/permissions"

export const Route = createFileRoute("/$accountId/app/packages")({
  head: titleHead("软件包"),
  component: () => <Page.App.Packages />,
  beforeLoad: ({ context }) =>
    requirePermission(context.queryClient, "package.read"),
})
