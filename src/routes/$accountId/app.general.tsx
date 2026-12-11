import { createFileRoute } from "@tanstack/react-router"

import { titleHead } from "@/lib/document-title"
import * as Page from "@/pages/index"

export const Route = createFileRoute("/$accountId/app/general")({
  head: titleHead("常规"),
  component: () => <Page.App.Settings.General />,
})
