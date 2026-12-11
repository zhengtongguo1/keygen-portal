import ConfirmationModal from "@/components/confirmation-modal"

interface UnsavedChangesModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function UnsavedChangesModal({
  open,
  onClose,
  onConfirm,
}: UnsavedChangesModalProps) {
  return (
    <ConfirmationModal
      title="未保存的更改"
      description="您有未保存的更改，这些更改将会丢失。您确定要继续吗？"
      label="丢弃"
      variant="destructive"
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  )
}
