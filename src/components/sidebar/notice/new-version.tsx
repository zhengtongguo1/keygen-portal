import { Button } from "@/components/ui/button"

import SidebarNoticeCard from "./card"

type SidebarNoticeNewVersionProps = {
  onReload: () => void
}

export default function SidebarNoticeNewVersion({
  onReload,
}: SidebarNoticeNewVersionProps) {
  return (
    <SidebarNoticeCard
      title="有新版本可用"
      description="刷新页面以获取最新的 Portal 更新。"
    >
      <Button size="sm" onClick={onReload}>
        刷新
      </Button>
    </SidebarNoticeCard>
  )
}
