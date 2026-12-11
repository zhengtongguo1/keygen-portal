import { createFileRoute } from "@tanstack/react-router"

import { titleHead } from "@/lib/document-title"
import * as Page from "@/pages/index"

export const Route = createFileRoute("/$accountId/app/learn")({
  head: titleHead("学习指南"),
  component: () => <Page.App.Learn />,
})
