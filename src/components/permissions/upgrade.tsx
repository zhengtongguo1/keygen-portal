import { Button } from "@/components/ui/button"

import { Lock } from "lucide-react"

import { PRICING_URL } from "@/lib/url"

import * as Forms from "@/components/forms"
import * as Skeletons from "@/components/skeletons"
import LockedOverlay from "@/components/locked-overlay"

export default function PermissionsUpgrade() {
  return (
    <Forms.Field.Header label="权限" variant="stacking">
      <LockedOverlay
        className="h-64"
        icon={<Lock className="size-4" />}
        title="权限是 EE 产品"
        description="控制每个用户、许可证、产品和令牌可以在您的账户中执行的操作。升级至Keygen EE解锁权限。"
        action={
          <Button size="sm" asChild>
            <a href={PRICING_URL} target="_blank" rel="noreferrer">
              查看定价
            </a>
          </Button>
        }
      >
        <Skeletons.PermissionSelect static />
      </LockedOverlay>
    </Forms.Field.Header>
  )
}
