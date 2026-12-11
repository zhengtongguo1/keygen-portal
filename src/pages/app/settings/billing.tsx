import { useState } from "react"
import { formatDate } from "date-fns"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"

import { ExternalLink } from "lucide-react"

import {
  useGetAccount,
  useGetAccountPlan,
  useGetAccountBilling,
  useManageSubscription,
  useCancelSubscription,
} from "@/queries/accounts"

import { toast } from "@/lib/toast"
import { formatPrice } from "@/lib/billing"
import { formatRange, DATE_FORMAT } from "@/lib/timestamps"

import { PlanAttributeDescriptions } from "@/types/plans"
import {
  BillingState,
  BillingStateLabels,
  BillingStateDescriptions,
  BillingAttributeDescriptions,
} from "@/types/billings"

import * as Attribute from "@/components/attribute"
import PageHeader from "@/components/page-header"
import ConfirmationModal from "@/components/confirmation-modal"

export default function BillingPage() {
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  const { data: account, isLoading: accountLoading } = useGetAccount()
  const { data: plan, isLoading: planLoading } = useGetAccountPlan(
    account?.relationships.plan?.data?.id,
  )
  const { data: billing, isLoading: billingLoading } = useGetAccountBilling(
    account?.relationships.billing?.data?.id,
  )

  const manageSubscription = useManageSubscription()
  const cancelSubscription = useCancelSubscription()

  const isLoading = accountLoading || planLoading || billingLoading

  const state = billing?.attributes.state
  const periodEnd = billing?.attributes.subscriptionPeriodEnd
  const billingPeriod = formatRange(
    billing?.attributes.subscriptionPeriodStart,
    billing?.attributes.subscriptionPeriodEnd,
  )
  const periodEndLabel = periodEnd
    ? formatDate(new Date(periodEnd), DATE_FORMAT)
    : "您当前经期的结束时间"

  const isCanceling =
    state === BillingState.Canceling || state === BillingState.Canceled

  const handleOpenPortal = async () => {
    try {
      const url = await manageSubscription.mutateAsync()

      window.location.href = url
    } catch {
      toast({ message: "无法打开计费门户。", variant: "error" })
    }
  }

  const handleCancelSubscription = async () => {
    try {
      await cancelSubscription.mutateAsync()

      toast({
        message: "计划取消订阅。",
        variant: "success",
      })
      setConfirmingCancel(false)
    } catch {
      toast({ message: "无法取消订阅。", variant: "error" })
    }
  }

  return (
    <section className="flex h-screen flex-col">
      <PageHeader title="账单" />

      <ScrollArea className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col px-4 py-4 md:px-10 md:py-8">
          <div className="grid w-full max-w-5xl grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-[1fr_2fr]">
            <div className="flex flex-col space-y-2">
              <h2 className="font-owners-wide text-lg text-content-loud">
                当前计划
              </h2>
              <p className="font-owners-text text-sm text-content-muted">
                您当前的订阅和计划限制概述。
              </p>
            </div>
            <div className="overflow-hidden rounded border border-accent bg-background shadow-sm dark:border-none dark:bg-background-1">
              <div className="flex flex-col gap-4 p-4">
                {isLoading ? (
                  <div className="flex flex-col gap-3">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                ) : (
                  <>
                    <Attribute.Field
                      label="名称"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="raw"
                          value={plan?.attributes.name ?? null}
                          emptyLabel="未设置"
                          tooltip={PlanAttributeDescriptions.name}
                        />
                      }
                    />
                    <Attribute.Field
                      label="状态"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="raw"
                          value={state ? BillingStateLabels[state] : null}
                          emptyLabel="未设置"
                          tooltip={
                            state
                              ? BillingStateDescriptions[state]
                              : BillingAttributeDescriptions.state
                          }
                        />
                      }
                    />
                    <Attribute.Field
                      label="计费周期"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="raw"
                          value={billingPeriod}
                          emptyLabel="未设置"
                          tooltip={
                            BillingAttributeDescriptions.subscriptionPeriodEnd
                          }
                        />
                      }
                    />
                    <Attribute.Field
                      label="价格"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="raw"
                          value={formatPrice(
                            plan?.attributes.price ?? null,
                            plan?.attributes.interval ?? null,
                          )}
                          tooltip={PlanAttributeDescriptions.price}
                        />
                      }
                    />
                    <Attribute.Field
                      label="每天的 API 请求数"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="string"
                          value={
                            plan?.attributes.maxReqs != null
                              ? String(plan.attributes.maxReqs)
                              : null
                          }
                          emptyLabel="无限制"
                          tooltip={PlanAttributeDescriptions.maxReqs}
                        />
                      }
                    />
                    <Attribute.Field
                      label="许可用户限制"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="string"
                          value={
                            plan?.attributes.maxUsers != null
                              ? String(plan.attributes.maxUsers)
                              : null
                          }
                          emptyLabel="无限制"
                          tooltip={PlanAttributeDescriptions.maxUsers}
                        />
                      }
                    />
                    <Attribute.Field
                      label="产品限制"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="string"
                          value={
                            plan?.attributes.maxProducts != null
                              ? String(plan.attributes.maxProducts)
                              : null
                          }
                          emptyLabel="无限制"
                          tooltip={PlanAttributeDescriptions.maxProducts}
                        />
                      }
                    />
                    <Attribute.Field
                      label="策略限额"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="string"
                          value={
                            plan?.attributes.maxPolicies != null
                              ? String(plan.attributes.maxPolicies)
                              : null
                          }
                          emptyLabel="无限制"
                          tooltip={PlanAttributeDescriptions.maxPolicies}
                        />
                      }
                    />
                    <Attribute.Field
                      label="管理员限制"
                      variant="none"
                      value={
                        <Attribute.Value
                          type="string"
                          value={
                            plan?.attributes.maxAdmins != null
                              ? String(plan.attributes.maxAdmins)
                              : null
                          }
                          emptyLabel="无限制"
                          tooltip={PlanAttributeDescriptions.maxAdmins}
                        />
                      }
                    />
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <h2 className="font-owners-wide text-lg text-content-loud">
                账单
              </h2>
              <p className="font-owners-text text-sm text-content-muted">
                更改计划、添加或编辑付款方式、编辑您的地址、添加您的税号以及查看和下载过去的收据。
              </p>
            </div>
            <div className="flex h-fit justify-end overflow-hidden rounded border border-accent bg-background-1 shadow-sm dark:border-none">
              <div className="flex flex-col gap-4 p-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    onClick={handleOpenPortal}
                    disabled={manageSubscription.isPending}
                  >
                    <ExternalLink className="size-4" />
                    打开计费门户
                  </Button>
                  {isCanceling ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span tabIndex={0} className="rounded-md">
                          <Button variant="destructive" size="sm" disabled>
                            取消订阅
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-64 bg-background-4 text-pretty text-content-muted">
                        {state
                          ? BillingStateDescriptions[state]
                          : BillingAttributeDescriptions.state}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setConfirmingCancel(true)}
                      disabled={cancelSubscription.isPending}
                    >
                      取消订阅
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      <ConfirmationModal
        open={confirmingCancel}
        onClose={() => setConfirmingCancel(false)}
        onConfirm={handleCancelSubscription}
        title="取消订阅"
        description={`您正在取消账户的订阅。当前订阅期于 ${periodEndLabel} 结束后，所有 API 访问都将被禁用。`}
        label="取消订阅"
        variant="destructive"
        confirmText="取消"
        disabled={cancelSubscription.isPending}
      />
    </section>
  )
}
