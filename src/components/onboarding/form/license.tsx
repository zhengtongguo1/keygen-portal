import { useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import * as Schemas from "@/schemas"

import { useCreateLicense } from "@/queries/licenses"

import * as fathom from "@/fathom"

import { toast } from "@/lib/toast"

import * as Forms from "@/components/forms"
import * as Licenses from "@/components/licenses"
import { Notice } from "@/components/notice"
import DocumentationLink from "@/components/documentation-link"

interface LicenseOnboardingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function LicenseOnboardingForm({
  open,
  onOpenChange,
}: LicenseOnboardingFormProps) {
  const form = useForm<
    Schemas.Licenses.CreateFormValues,
    unknown,
    Schemas.Licenses.CreateValues
  >({
    resolver: zodResolver(Schemas.Licenses.CreateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      key: "",
      policyId: "",
    },
  })

  const createLicense = useCreateLicense()

  const handleSubmit = useCallback(
    async (values: Schemas.Licenses.CreateValues) => {
      await createLicense.mutateAsync(values)
      toast({ message: "已创建许可证", variant: "success" })
      fathom.track("onboarding: license completed")
    },
    [createLicense],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onSubmit={handleSubmit}
          isPending={createLicense.isPending}
          description="创建新许可证"
          errorMessage="创建许可证失败"
          submitLabel="创建许可证"
          className="md:h-[54vh]!"
        >
          <Forms.Section.Step
            crumb="许可证属性"
            fields={["policyId", "name", "key"]}
          >
            <div className="flex flex-col">
              <Notice className="m-4 mb-2 max-w-3xl">
                <Notice.Title>许可证授予对您的产品的访问权限</Notice.Title>
                <Notice.Description>
                  每个许可证资源将实施一项策略，该策略将定义该许可证必须遵循才能保持有效的“规则”。
                </Notice.Description>
              </Notice>

              <Forms.Field.Title>
                <Licenses.Form.Fields
                  schema="create"
                  include={["name"]}
                  titleVariant
                  fieldVariant="stacking"
                  autoFocus="name"
                />
              </Forms.Field.Title>

              <Forms.Section.Card title="许可证属性">
                <Forms.Section.Columns>
                  <Forms.Section.Column>
                    <Licenses.Form.Fields
                      schema="create"
                      include={["policyId"]}
                      fieldVariant="stacking"
                    />
                    <Notice className="max-w-3xl">
                      <Notice.Description>
                        这应该是您在上一步中创建的策略。
                      </Notice.Description>
                    </Notice>
                  </Forms.Section.Column>
                  <Forms.Section.Column>
                    <Licenses.Form.Fields
                      schema="create"
                      include={["key"]}
                      fieldVariant="stacking"
                    />
                    <Notice className="max-w-3xl">
                      <Notice.Description>
                        创建新许可证时，您可以选择手动指定许可证密钥。
                      </Notice.Description>
                    </Notice>
                  </Forms.Section.Column>
                </Forms.Section.Columns>
              </Forms.Section.Card>

              <DocumentationLink page="licenses" />
            </div>
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
