import { useCallback } from "react"
import { useForm } from "react-hook-form"
import { useParams } from "@tanstack/react-router"

import { Separator } from "@/components/ui/separator"

import * as Schemas from "@/schemas"
import { useGetComponent, useUpdateComponent } from "@/queries/components"

import { toast } from "@/lib/toast"
import { pickDirtyValues } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { recordToMetadataPairs } from "@/schemas/metadata"

import * as Forms from "@/components/forms"
import * as Components from "@/components/components"

interface EditComponentFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditComponentForm({
  open,
  onOpenChange,
}: EditComponentFormProps) {
  const { id } = useParams({ from: "/$accountId/app/components/$id" })
  const { data: component } = useGetComponent(id)

  const updateComponent = useUpdateComponent(component?.id ?? "")

  const form = useForm<
    Schemas.Components.UpdateFormValues,
    unknown,
    Schemas.Components.UpdateValues
  >({
    resolver: zodResolver(Schemas.Components.UpdateSchema),
    mode: "onChange",
    values: {
      name: component?.attributes.name ?? "",
      metadata: recordToMetadataPairs(component?.attributes.metadata),
    },
    resetOptions: { keepDirtyValues: true },
  })

  const handleSubmit = useCallback(
    async (values: Schemas.Components.UpdateValues) => {
      await updateComponent.mutateAsync(pickDirtyValues(form, values))
      toast({ message: "组件已更新", variant: "success" })
    },
    [form, updateComponent],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Sheet
          title="编辑现有组件"
          onSubmit={handleSubmit}
          errorMessage="更新组件失败"
          isPending={updateComponent.isPending}
          submitLabel="更新"
        >
          <Forms.Section.Columns title="属性">
            <Forms.Section.Column>
              <Components.Form.Fields
                schema="edit"
                include={["name"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Column>
          </Forms.Section.Columns>

          <Separator className="my-8" />

          <Components.Form.Fields
            schema="edit"
            include={["metadata"]}
            fieldVariant="stacking"
          />
        </Forms.Layout.Sheet>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
