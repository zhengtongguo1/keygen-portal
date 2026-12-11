import { useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import * as Schemas from "@/schemas"

import { useCreatePolicy } from "@/queries/policies"

import * as fathom from "@/fathom"

import { toast } from "@/lib/toast"

import * as Forms from "@/components/forms"
import * as Policies from "@/components/policies"
import { Button } from "@/components/ui/button"
import { Notice } from "@/components/notice"

const LICENSING_MODEL_URL = "https://keygen.sh/docs/choosing-a-licensing-model/"

interface PolicyOnboardingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function PolicyOnboardingForm({
  open,
  onOpenChange,
}: PolicyOnboardingFormProps) {
  const form = useForm<
    Schemas.Policies.CreateFormValues,
    unknown,
    Schemas.Policies.CreateValues
  >({
    resolver: zodResolver(Schemas.Policies.CreateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      duration: null,
      strict: false,
      product: { id: "" },
    },
  })

  const createPolicy = useCreatePolicy()

  const handleSubmit = useCallback(
    async (values: Schemas.Policies.CreateValues) => {
      await createPolicy.mutateAsync(values)
      toast({ message: "策略已创建", variant: "success" })
      fathom.track("onboarding: policy completed")
    },
    [createPolicy],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onSubmit={handleSubmit}
          isPending={createPolicy.isPending}
          description="创建新策略"
          errorMessage="创建策略失败"
          submitLabel="提交"
          className="md:h-[56vh]!"
        >
          <Forms.Section.Step crumb="策略属性" fields={["name", "product.id"]}>
            <div className="flex flex-col">
              <Notice className="m-4 mb-2 max-w-3xl">
                <Notice.Title>策略定义不同许可证类型的行为</Notice.Title>
                <Notice.Description>
                  策略可以针对许多不同的事物，从产品的不同“级别”（例如基本与专业）到细粒度的功能策略。您可以稍后添加更多高级策略，但现在让我们创建一个简单的策略来开始。
                </Notice.Description>
              </Notice>

              <Forms.Field.Title>
                <Policies.Form.Fields
                  schema="create"
                  include={["name"]}
                  titleVariant
                  fieldVariant="stacking"
                  autoFocus="name"
                />
              </Forms.Field.Title>

              <Forms.Section.Card title="策略属性">
                <Forms.Section.Columns>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["product"]}
                      fieldVariant="stacking"
                    />
                    <Notice className="max-w-3xl">
                      <Notice.Description>
                        这应该是您在上一步中创建的产品。
                      </Notice.Description>
                    </Notice>
                  </Forms.Section.Column>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["duration"]}
                      fieldVariant="stacking"
                    />
                    <Notice className="max-w-3xl">
                      <Notice.Description>
                        实施此策略的许可证将在您指定的期限内有效。
                      </Notice.Description>
                    </Notice>
                  </Forms.Section.Column>
                </Forms.Section.Columns>
              </Forms.Section.Card>

              <Notice className="mx-4 max-w-3xl">
                <Notice.Description>
                  查看我们的指南，了解如何设置满足您的许可要求的策略{" "}
                  <Button
                    asChild
                    size="link"
                    variant="link"
                    className="mt-0.25 h-4 text-xs"
                  >
                    <a
                      href={LICENSING_MODEL_URL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      关于选择许可模式
                    </a>
                  </Button>
                  .
                </Notice.Description>
              </Notice>
            </div>
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
