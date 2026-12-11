import { useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import * as Schemas from "@/schemas"
import { DistributionStrategy } from "@/types/products"

import { useCreateProduct } from "@/queries/products"

import * as fathom from "@/fathom"

import { toast } from "@/lib/toast"

import * as Forms from "@/components/forms"
import * as Products from "@/components/products"
import { Notice } from "@/components/notice"
import DocumentationLink from "@/components/documentation-link"

interface ProductOnboardingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ProductOnboardingForm({
  open,
  onOpenChange,
}: ProductOnboardingFormProps) {
  const form = useForm<
    Schemas.Products.CreateFormValues,
    unknown,
    Schemas.Products.CreateValues
  >({
    resolver: zodResolver(Schemas.Products.CreateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      code: "",
      url: "",
      platforms: [],
      permissions: null,
      metadata: [],
      distributionStrategy: DistributionStrategy.Licensed,
    },
  })

  const createProduct = useCreateProduct()

  const handleSubmit = useCallback(
    async (values: Schemas.Products.CreateValues) => {
      await createProduct.mutateAsync(values)
      toast({ message: "产品已创建", variant: "success" })
      fathom.track("onboarding: product completed")
    },
    [createProduct],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onSubmit={handleSubmit}
          isPending={createProduct.isPending}
          description="创建新产品"
          errorMessage="创建产品失败"
          submitLabel="创建产品"
        >
          <Forms.Section.Step crumb="新建产品" fields={["name", "code"]}>
            <div className="flex flex-col gap-4 p-6">
              <Notice className="max-w-3xl">
                <Notice.Title>产品代表您销售、许可和分发的物品。</Notice.Title>
                <Notice.Description>
                  如果您销售多种产品，产品资源用于对策略和许可证进行分段。这使您可以组织多个产品之间的许可证和策略。如果您销售的产品不超过
                  1 种，这将是一次性步骤。
                </Notice.Description>
              </Notice>

              <Products.Form.Fields
                schema="create"
                include={["name", "code"]}
                fieldVariant="stacking"
                autoFocus="name"
              />

              <DocumentationLink page="products" />
            </div>
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
