import { useState } from "react"

import { downloadBlob } from "@/lib/download"

import { Notice } from "@/components/notice"
import GuardModal from "@/components/guard-modal"
import ClipboardValue from "@/components/clipboard-value"

const BACKUP_CODES_FILENAME = "keygen-backup-codes.txt"

interface BackupCodesDialogProps {
  backupCodes: string[] | null
  onClose: () => void
}

export default function BackupCodesDialog({
  backupCodes,
  onClose,
}: BackupCodesDialogProps) {
  const [copied, setCopied] = useState(false)

  const content = backupCodes?.join("\n") ?? ""

  return (
    <GuardModal
      open={!!backupCodes}
      onOpenChange={(open) => {
        if (open) return

        setCopied(false)
        onClose()
      }}
      title="保存您的备份代码"
      acknowledgment="我已了解，或已下载或复制备用验证码。"
      isAcknowledged={copied}
      action={{
        label: "下载代码",
        onClick: () =>
          downloadBlob(content, BACKUP_CODES_FILENAME, "text/plain"),
      }}
    >
      {backupCodes && (
        <div className="flex flex-col gap-6">
          <Notice>
            <Notice.Description>
              如果您无法访问身份验证器应用程序，您可以使用这些备用代码之一登录。每个代码只能使用一次。
            </Notice.Description>
          </Notice>

          <ClipboardValue
            value={content}
            className="sm:columns-2"
            onCopy={() => setCopied(true)}
          />

          <Notice variant="warning">
            <Notice.Description>
              一旦该模式关闭，备份代码将无法再次显示。请下载或复制代码并将其存储在安全位置，然后再继续。
            </Notice.Description>
          </Notice>
        </div>
      )}
    </GuardModal>
  )
}
