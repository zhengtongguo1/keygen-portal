import { useCallback, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useParams } from "@tanstack/react-router"

import { toast } from "@/lib/toast"

import {
  useGetPolicy,
  useCreatePolicy,
  useListPolicyEntitlements,
  useAttachPolicyEntitlements,
} from "@/queries/policies"
import { useCreateEntitlement } from "@/queries/entitlements"
import { useResourceNavigate } from "@/hooks/use-resource-navigate"

import * as Schemas from "@/schemas"

import { PolicyMode } from "@/types/policies"
import { settleCreateEntitlements } from "@/lib/entitlements"

import * as Forms from "@/components/forms"
import * as Loading from "@/components/loading"
import * as Policies from "@/components/policies"
import { Notice } from "@/components/notice"
import { Separator } from "@/components/ui/separator"
import CollapsibleCard from "@/components/collapsible-card"

interface DuplicatePolicyFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DuplicatePolicyForm({
  open,
  onOpenChange,
}: DuplicatePolicyFormProps) {
  const { id } = useParams({ from: "/$accountId/app/policies/$id" })
  const {
    data: policy,
    isLoading: policyLoading,
    isError: policyError,
  } = useGetPolicy(id)
  const { data: policyEntitlements = [] } = useListPolicyEntitlements(id, {
    limit: 100,
  })

  const createPolicy = useCreatePolicy()
  const createEntitlement = useCreateEntitlement()
  const attachEntitlements = useAttachPolicyEntitlements()

  const navigateToResource = useResourceNavigate()
  const mode = PolicyMode.Duplicate

  const defaultValues = useMemo(() => {
    if (!policy) return undefined
    const values =
      Schemas.Policies.getFormValuesFromPolicy<Schemas.Policies.CreateFormValues>(
        policy,
        { product: true },
      )
    return {
      ...values,
      name: `${values.name} (dup)`,
      entitlements: { attach: policyEntitlements.map((e) => e.id), create: [] },
    }
  }, [policy, policyEntitlements])

  const form = useForm<
    Schemas.Policies.CreateFormValues,
    unknown,
    Schemas.Policies.CreateValues
  >({
    resolver: zodResolver(Schemas.Policies.CreateSchema),
    mode: "onChange",
    values: defaultValues,
  })

  const handleSubmit = useCallback(
    async (values: Schemas.Policies.CreateValues) => {
      if (!policy) return

      const createdEntitlementIds = await settleCreateEntitlements({
        form,
        createMutation: createEntitlement,
        values: values.entitlements,
      })
      if (!createdEntitlementIds) {
        throw new Error("无法创建授权项")
      }

      const created = await createPolicy.mutateAsync({
        ...values,
        entitlements: { attach: [], create: [] },
      })

      if (createdEntitlementIds.length > 0)
        await attachEntitlements.mutateAsync({
          policyId: created.id,
          entitlementIds: createdEntitlementIds,
        })

      toast({ message: "策略已创建", variant: "success" })
      await navigateToResource(created)
    },
    [
      form,
      policy,
      createPolicy,
      createEntitlement,
      attachEntitlements,
      navigateToResource,
    ],
  )

  if (policyLoading) {
    return (
      <div className="flex w-full justify-center py-8">
        <Loading.Dots />
      </div>
    )
  }

  if (policyError || !policy) {
    return (
      <p className="text-center text-sm text-destructive">加载策略失败。</p>
    )
  }

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog
        open={open}
        onOpenChange={onOpenChange}
        size="fullscreen"
      >
        {policyLoading ? (
          <div className="flex w-full justify-center py-8">
            <Loading.Dots />
          </div>
        ) : policyError || !policy ? (
          <p className="text-center text-sm text-destructive">加载策略失败。</p>
        ) : (
          <Forms.Layout.Sheet
            title="复制现有策略"
            onSubmit={handleSubmit}
            errorMessage="创建策略失败"
            isPending={
              createPolicy.isPending ||
              createEntitlement.isPending ||
              attachEntitlements.isPending
            }
            submitLabel="创建"
            size="fullscreen"
          >
            <Forms.Section.Columns title="属性">
              <Forms.Section.Column>
                <Policies.Form.Fields
                  schema="create"
                  mode={mode}
                  include={[
                    "authenticationStrategy",
                    "checkInInterval",
                    "checkInIntervalCount",
                    "componentMatchingStrategy",
                    "componentUniquenessStrategy",
                    "duration",
                    "expirationBasis",
                    "expirationStrategy",
                    "floating",
                    "heartbeatBasis",
                    "heartbeatCullStrategy",
                    "heartbeatDuration",
                    "heartbeatResurrectionStrategy",
                    "machineLeasingStrategy",
                    "machineMatchingStrategy",
                    "machineUniquenessStrategy",
                    "maxCores",
                    "maxMemory",
                    "maxDisk",
                    "maxMachines",
                  ]}
                />
              </Forms.Section.Column>
              <Forms.Section.Column>
                <Policies.Form.Fields
                  schema="create"
                  mode={mode}
                  include={[
                    "maxProcesses",
                    "maxUses",
                    "maxUsers",
                    "name",
                    "overageStrategy",
                    "processLeasingStrategy",
                    "product",
                    "protected",
                    "renewalBasis",
                    "renewalStrategy",
                    "requireCheckIn",
                    "requireChecksumScope",
                    "requireComponentsScope",
                    "requireFingerprintScope",
                    "requireHeartbeat",
                    "requireMachineScope",
                    "requirePolicyScope",
                    "requireProductScope",
                    "requireUserScope",
                    "requireVersionScope",
                    "strict",
                    "transferStrategy",
                    "usePool",
                  ]}
                />
              </Forms.Section.Column>
            </Forms.Section.Columns>

            <Separator className="my-8" />

            <Forms.Section.Columns>
              <Forms.Section.Column>
                <Policies.Form.Fields
                  schema="create"
                  mode={mode}
                  include={["metadata"]}
                />
              </Forms.Section.Column>
              <Forms.Section.Column>
                <Policies.Form.Fields
                  schema="create"
                  mode={mode}
                  attachedEntitlements={policyEntitlements}
                  include={["entitlements.attach", "entitlements.create"]}
                />
              </Forms.Section.Column>
            </Forms.Section.Columns>

            <Separator className="my-8" />

            <CollapsibleCard
              title="离线配置"
              defaultOpen={false}
              containerClass="w-full"
            >
              <div className="flex flex-col gap-4">
                <Policies.Form.Fields
                  schema="create"
                  mode={mode}
                  include={["scheme"]}
                />
                <Notice variant="warning">
                  <Notice.Title>
                    在此策略上设置加密方案将以加密方式签署其许可证密钥。
                  </Notice.Title>
                  <Notice.Description>
                    这将使嵌入在每个密钥中的数据不可变。对于大多数用例，建议检查许可证文件。许可证文件不需要加密方案。避免将签名密钥与许可证文件结合起来。
                  </Notice.Description>
                </Notice>
              </div>
            </CollapsibleCard>
          </Forms.Layout.Sheet>
        )}
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
