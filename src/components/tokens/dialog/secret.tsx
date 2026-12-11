import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import ClipboardValue from "@/components/clipboard-value"

interface TokenSecretDialogProps {
  secret: string | null
  onClose: () => void
}

export default function TokenSecretDialog({
  secret,
  onClose,
}: TokenSecretDialogProps) {
  return (
    <AlertDialog open={!!secret} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader className="px-6 pt-6 text-start">
          <AlertDialogTitle className="text-base">
            保存您的令牌
          </AlertDialogTitle>
          <AlertDialogDescription>
            这是我们唯一一次显示此令牌。复制它并将其存储在安全的地方 -
            您将无法再次检索它。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="px-6 py-4">
          {secret && <ClipboardValue value={secret} />}
        </div>
        <AlertDialogFooter className="gap-4 border-t border-accent p-4">
          <Button onClick={onClose}>完成</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
