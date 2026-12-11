import { createFileRoute } from "@tanstack/react-router"
import * as Auth from "@/components/auth"
import { titleHead } from "@/lib/document-title"

export const Route = createFileRoute("/auth/")({
  head: titleHead("登录"),
  component: () => <Auth.Form.Account />,
})
