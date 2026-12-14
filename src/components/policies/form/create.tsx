import { useState, useMemo, useCallback } from "react"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form"

import {
  Clock,
  ClockFading,
  Infinity as InfinityIcon,
  Hexagon,
  User,
  Cpu,
  Activity,
  Binary,
  Hash,
  Info,
} from "lucide-react"

import * as Schemas from "@/schemas"
import { PolicyTemplateSelection } from "@/schemas/policies"
import {
  TimingTemplates,
  AccessTemplates,
  MeteredTemplates,
  PolicyTemplateLabels,
  PolicyTemplateDescriptions,
} from "@/types/policies"

import { settleRelationships } from "@/lib/relationships"
import { settleCreateEntitlements } from "@/lib/entitlements"

import { useMobile } from "@/hooks/use-mobile"
import { useResourceNavigate } from "@/hooks/use-resource-navigate"

import {
  useCreatePolicy,
  useAttachPolicyEntitlements,
} from "@/queries/policies"
import { useCreateEntitlement } from "@/queries/entitlements"

import * as Forms from "@/components/forms"
import * as Policies from "@/components/policies"
import CollapsibleCard from "@/components/collapsible-card"
import DocumentationLink from "@/components/documentation-link"
import { Notice } from "@/components/notice"
import { CardSelector, CardOption } from "@/components/card-selector"
import { BadgeGroup, BadgeGroupItem } from "@/components/badge-group"

type CreatePolicyMode = "templates" | "scratch"

interface CreatePolicyFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreatePolicyForm({
  open,
  onOpenChange,
}: CreatePolicyFormProps) {
  const createPolicy = useCreatePolicy()
  const createEntitlement = useCreateEntitlement()
  const attachEntitlements = useAttachPolicyEntitlements()

  const navigateToResource = useResourceNavigate()

  const [mode, setMode] = useState<CreatePolicyMode>("templates")
  const [selection, setSelection] = useState<PolicyTemplateSelection | null>(
    null,
  )

  const schema = useMemo(
    () =>
      mode === "scratch"
        ? Schemas.Policies.CreateSchema
        : Schemas.Policies.composeSchema<
            Schemas.Policies.CreateFormValues,
            Schemas.Policies.CreateValues
          >(
            {
              timing: selection?.timing ?? null,
              access: selection?.access ?? [],
              metered: selection?.metered ?? [],
              offline: selection?.offline ?? false,
            },
            { product: true },
          ),
    [mode, selection],
  )

  const form = useForm<
    Schemas.Policies.CreateFormValues,
    unknown,
    Schemas.Policies.CreateValues
  >({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: Schemas.Policies.getCreateSchemaDefaults(schema),
  })

  const handleTemplatesSubmit = useCallback(
    (values: Schemas.Policies.TemplateValues) => {
      const newSelection: PolicyTemplateSelection = {
        timing: values.timing ?? null,
        access: values.access ?? [],
        metered: values.metered ?? [],
        advanced: !!values.advanced,
        offline: !!values.offline,
      }

      setSelection(newSelection)

      const newSchema = Schemas.Policies.composeSchema<
        Schemas.Policies.CreateFormValues,
        Schemas.Policies.CreateValues
      >(newSelection, { product: true })
      form.reset(Schemas.Policies.getCreateSchemaDefaults(newSchema), {
        keepDefaultValues: false,
      })
    },
    [form],
  )

  const handleCreatePolicy = useCallback(
    async (values: Schemas.Policies.CreateValues) => {
      const createdEntitlementIds = await settleCreateEntitlements({
        form,
        createMutation: createEntitlement,
        values: values.entitlements,
      })
      if (!createdEntitlementIds) {
        throw new Error("无法创建授权项")
      }

      const policy = await createPolicy.mutateAsync({
        ...values,
        entitlements: { attach: [], create: [] },
      })

      await settleRelationships({
        message: "策略已创建",
        steps: [
          createdEntitlementIds.length > 0 && {
            failure: "未能关联授权项",
            run: () =>
              attachEntitlements.mutateAsync({
                policyId: policy.id,
                entitlementIds: createdEntitlementIds,
              }),
          },
        ],
      })

      await navigateToResource(policy)
    },
    [
      form,
      createPolicy,
      createEntitlement,
      attachEntitlements,
      navigateToResource,
    ],
  )

  const handleSubmit = useCallback(
    async (values: Schemas.Policies.CreateValues) => {
      await handleCreatePolicy(values)
    },
    [handleCreatePolicy],
  )

  const handleOpenChange = useCallback(
    (value: boolean) => {
      onOpenChange(value)
      if (!value) {
        setMode("templates")
        setSelection(null)
      }
    },
    [onOpenChange],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Overlay open={open} onOpenChange={handleOpenChange} />

      {mode === "templates" && !selection && (
        <TemplatesSelectionForm
          open={open}
          onOpenChange={handleOpenChange}
          onSubmit={handleTemplatesSubmit}
          onStartScratch={() => {
            form.reset(
              Schemas.Policies.getCreateSchemaDefaults(
                Schemas.Policies.CreateSchema,
              ),
              {
                keepDefaultValues: false,
              },
            )
            setMode("scratch")
          }}
        />
      )}

      {mode === "templates" && selection && (
        <TemplatesForm
          form={form}
          open={open}
          onOpenChange={handleOpenChange}
          selection={selection}
          onBack={() => setSelection(null)}
          onSubmit={handleSubmit}
          isPending={
            createPolicy.isPending ||
            createEntitlement.isPending ||
            attachEntitlements.isPending
          }
          errorMessage="创建策略失败"
        />
      )}

      {mode === "scratch" && (
        <ScratchForm
          form={form}
          open={open}
          onOpenChange={handleOpenChange}
          onBack={() => {
            setMode("templates")
            setSelection(null)
          }}
          onSubmit={handleSubmit}
          isPending={
            createPolicy.isPending ||
            createEntitlement.isPending ||
            attachEntitlements.isPending
          }
          errorMessage="创建策略失败"
        />
      )}
    </Forms.Provider>
  )
}

interface TemplatesSelectionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: Schemas.Policies.TemplateValues) => void
  onStartScratch: () => void
}

function TemplatesSelectionForm({
  open,
  onOpenChange,
  onSubmit,
  onStartScratch,
}: TemplatesSelectionFormProps) {
  const isMobile = useMobile()

  const form = useForm<
    Schemas.Policies.TemplateFormValues,
    unknown,
    Schemas.Policies.TemplateValues
  >({
    resolver: zodResolver(Schemas.Policies.TemplateSchema),
    defaultValues: {
      timing: null,
      access: [],
      metered: [],
      advanced: true,
      offline: true,
    },
  })

  const timingOptions: CardOption<TimingTemplates>[] = [
    {
      value: TimingTemplates.Perpetual,
      label: PolicyTemplateLabels[TimingTemplates.Perpetual],
      icon: <InfinityIcon className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[TimingTemplates.Perpetual],
    },
    {
      value: TimingTemplates.Timed,
      label: PolicyTemplateLabels[TimingTemplates.Timed],
      icon: <Clock className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[TimingTemplates.Timed],
    },
    {
      value: TimingTemplates.PerpetualFallback,
      label: PolicyTemplateLabels[TimingTemplates.PerpetualFallback],
      icon: <ClockFading className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[TimingTemplates.PerpetualFallback],
    },
  ]

  const accessOptions: CardOption<AccessTemplates>[] = [
    {
      value: AccessTemplates.NodeLocked,
      label: PolicyTemplateLabels[AccessTemplates.NodeLocked],
      icon: <Hexagon className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[AccessTemplates.NodeLocked],
    },
    {
      value: AccessTemplates.UserLocked,
      label: PolicyTemplateLabels[AccessTemplates.UserLocked],
      icon: <User className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[AccessTemplates.UserLocked],
    },
  ]

  const meteredOptions: CardOption<MeteredTemplates>[] = [
    {
      value: MeteredTemplates.ProcessBased,
      label: PolicyTemplateLabels[MeteredTemplates.ProcessBased],
      icon: <Cpu className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[MeteredTemplates.ProcessBased],
    },
    {
      value: MeteredTemplates.LeaseBased,
      label: PolicyTemplateLabels[MeteredTemplates.LeaseBased],
      icon: <Activity className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[MeteredTemplates.LeaseBased],
    },
    {
      value: MeteredTemplates.FeatureBased,
      label: PolicyTemplateLabels[MeteredTemplates.FeatureBased],
      icon: <Binary className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[MeteredTemplates.FeatureBased],
    },
    {
      value: MeteredTemplates.UsageBased,
      label: PolicyTemplateLabels[MeteredTemplates.UsageBased],
      icon: <Hash className="size-6 text-content-subdued md:size-5" />,
      tooltip: PolicyTemplateDescriptions[MeteredTemplates.UsageBased],
    },
  ]

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog
        open={open}
        onOpenChange={onOpenChange}
        disableOverlay
      >
        <Forms.Section.Header>
          <Forms.Section.Title className="text-base">
            新建策略
          </Forms.Section.Title>
          <Forms.Section.Description className="text-sm">
            选择适用于该策略的所有参数
          </Forms.Section.Description>
        </Forms.Section.Header>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ScrollArea className="h-[calc(100vh-15rem)] md:w-3xl">
            <div className="space-y-8">
              <Forms.Field.CardSelector title="有效期类型">
                <FormField
                  control={form.control}
                  name="timing"
                  render={({ field }) => (
                    <FormItem>
                      <CardSelector
                        options={timingOptions}
                        value={field.value}
                        onChange={(value) =>
                          field.onChange(
                            field.value === value ? undefined : value,
                          )
                        }
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Field.CardSelector>

              <Forms.Field.CardSelector title="访问控制" multiselect>
                <FormField
                  control={form.control}
                  name="access"
                  render={({ field }) => (
                    <FormItem>
                      <CardSelector
                        options={accessOptions}
                        multiple
                        value={field.value ?? []}
                        onChange={(value) => field.onChange(value)}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Field.CardSelector>

              <Forms.Field.CardSelector title="计量" multiselect>
                <FormField
                  control={form.control}
                  name="metered"
                  render={({ field }) => (
                    <FormItem>
                      <CardSelector
                        options={meteredOptions}
                        multiple
                        value={field.value ?? []}
                        onChange={(value) => field.onChange(value)}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Field.CardSelector>
            </div>
          </ScrollArea>

          <div className="flex flex-col">
            <div className="flex items-center gap-8 border-t border-accent p-4">
              <FormField
                control={form.control}
                name="offline"
                render={({ field }) => (
                  <FormItem className="flex items-center">
                    <FormControl>
                      <Checkbox
                        id="offline"
                        checked={!!field.value}
                        onCheckedChange={(value) => field.onChange(!!value)}
                      />
                    </FormControl>
                    <Label htmlFor="offline">离线</Label>
                    {isMobile ? (
                      <Popover>
                        <PopoverTrigger onClick={(e) => e.stopPropagation()}>
                          <Info className="size-5 text-content-subdued" />
                        </PopoverTrigger>
                        <PopoverContent className="ml-2 max-w-64 bg-background-4 text-content-muted">
                          启用离线许可证验证
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-4 text-content-subdued" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64 bg-background-4 text-content-muted">
                          启用离线许可证验证
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="advanced"
                render={({ field }) => (
                  <FormItem className="flex items-center">
                    <FormControl>
                      <Checkbox
                        id="advanced"
                        checked={!!field.value}
                        onCheckedChange={(value) => field.onChange(!!value)}
                      />
                    </FormControl>
                    <Label htmlFor="advanced">包括高级配置</Label>
                    {isMobile ? (
                      <Popover>
                        <PopoverTrigger onClick={(e) => e.stopPropagation()}>
                          <Info className="size-5 text-content-subdued" />
                        </PopoverTrigger>
                        <PopoverContent className="ml-2 max-w-64 bg-background-4 text-content-muted">
                          包括附加配置选项
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-4 text-content-subdued" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64 bg-background-4 text-content-muted">
                          包括附加配置选项
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-between gap-4 border-t border-accent p-4">
              <Button
                variant="outline"
                type="button"
                onClick={onStartScratch}
                className="max-w-48 flex-1 basis-1/2"
              >
                从头开始
              </Button>
              <Button type="submit" className="max-w-48 flex-1 basis-1/2">
                继续
              </Button>
            </div>
          </div>
        </form>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}

interface TemplatesFormProps {
  form: UseFormReturn<
    Schemas.Policies.CreateFormValues,
    unknown,
    Schemas.Policies.CreateValues
  >
  open: boolean
  onOpenChange: (open: boolean) => void
  selection: PolicyTemplateSelection
  onSubmit: (data: Schemas.Policies.CreateValues) => void | Promise<void>
  onBack: () => void
  isPending: boolean
  errorMessage?: string
}

function TemplatesForm({
  form,
  open,
  onOpenChange,
  selection,
  onSubmit,
  onBack,
  isPending,
  errorMessage,
}: TemplatesFormProps) {
  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog
        open={open}
        onOpenChange={onOpenChange}
        disableOverlay
      >
        <Forms.Layout.Wizard
          onSubmit={onSubmit}
          onBack={onBack}
          isPending={isPending}
          errorMessage={errorMessage}
          description={
            <BadgeGroup prefix="正在新建" suffix="策略" mobileMax={1}>
              {selection.timing === TimingTemplates.Perpetual && (
                <BadgeGroupItem>
                  <InfinityIcon />
                  永久
                </BadgeGroupItem>
              )}
              {selection.timing === TimingTemplates.Timed && (
                <BadgeGroupItem>
                  <Clock />
                  定时
                </BadgeGroupItem>
              )}
              {selection.timing === TimingTemplates.PerpetualFallback && (
                <BadgeGroupItem>
                  <ClockFading />
                  Perpetual-fallback
                </BadgeGroupItem>
              )}
              {selection.access.includes(AccessTemplates.NodeLocked) && (
                <BadgeGroupItem>
                  <Hexagon />
                  Node-locked
                </BadgeGroupItem>
              )}
              {selection.access.includes(AccessTemplates.UserLocked) && (
                <BadgeGroupItem>
                  <User />
                  User-locked
                </BadgeGroupItem>
              )}
              {selection.metered.includes(MeteredTemplates.ProcessBased) && (
                <BadgeGroupItem>
                  <Cpu />
                  Process-based
                </BadgeGroupItem>
              )}
              {selection.metered.includes(MeteredTemplates.LeaseBased) && (
                <BadgeGroupItem>
                  <Activity />
                  Lease-based
                </BadgeGroupItem>
              )}
              {selection.metered.includes(MeteredTemplates.FeatureBased) && (
                <BadgeGroupItem>
                  <Binary />
                  Feature-based
                </BadgeGroupItem>
              )}
              {selection.metered.includes(MeteredTemplates.UsageBased) && (
                <BadgeGroupItem>
                  <Hash />
                  Usage-based
                </BadgeGroupItem>
              )}
            </BadgeGroup>
          }
        >
          <Forms.Section.Step crumb="常规属性" fields={["name", "product.id"]}>
            <Forms.Field.Title>
              <Policies.Form.Fields
                schema="create"
                include={["name"]}
                titleVariant
                fieldVariant="stacking"
                autoFocus="name"
              />
            </Forms.Field.Title>

            <Forms.Section.Card title="常规属性">
              <Policies.Form.Fields
                schema="create"
                include={["product"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Card>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          {(selection.timing === TimingTemplates.Timed ||
            selection.timing === TimingTemplates.PerpetualFallback) && (
            <Forms.Section.Step
              crumb={
                selection.timing === TimingTemplates.Timed
                  ? "Timed configuration"
                  : "Perpetual-fallback configuration"
              }
              fields={[
                "duration",
                "expirationStrategy",
                "expirationBasis",
                "renewalBasis",
                "renewalStrategy",
                "transferStrategy",
              ]}
            >
              <Forms.Section.Card title="有效期类型">
                <Policies.Form.Fields schema="create" include={["duration"]} />
                <Forms.Section.Toggled>
                  <Forms.Section.Columns>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={[
                          "expirationStrategy",
                          "expirationBasis",
                          "transferStrategy",
                        ]}
                      />
                    </Forms.Section.Column>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={["renewalStrategy", "renewalBasis"]}
                      />
                    </Forms.Section.Column>
                  </Forms.Section.Columns>
                </Forms.Section.Toggled>
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {(selection.access.includes(AccessTemplates.NodeLocked) ||
            selection.metered.includes(MeteredTemplates.ProcessBased) ||
            selection.metered.includes(MeteredTemplates.LeaseBased)) && (
            <Forms.Section.Step
              crumb="设备绑定配置"
              fields={[
                "maxMachines",
                "maxCores",
                "maxMemory",
                "maxDisk",
                "requireFingerprintScope",
                "machineUniquenessStrategy",
                "machineMatchingStrategy",
                "componentUniquenessStrategy",
                "componentMatchingStrategy",
                "overageStrategy",
                "machineLeasingStrategy",
              ]}
            >
              <Forms.Section.Card title="设备配置">
                <Forms.Section.Columns>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["maxMachines", "maxCores"]}
                    />
                  </Forms.Section.Column>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["maxMemory", "maxDisk"]}
                    />
                  </Forms.Section.Column>
                </Forms.Section.Columns>
                <Forms.Section.Toggled>
                  <Forms.Section.Columns>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={[
                          "machineUniquenessStrategy",
                          "machineMatchingStrategy",
                          "componentUniquenessStrategy",
                        ]}
                      />
                    </Forms.Section.Column>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={[
                          "componentMatchingStrategy",
                          "overageStrategy",
                          "machineLeasingStrategy",
                        ]}
                      />
                    </Forms.Section.Column>
                  </Forms.Section.Columns>
                </Forms.Section.Toggled>
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.access.includes(AccessTemplates.UserLocked) && (
            <Forms.Section.Step crumb="用户绑定配置" fields={["maxUsers"]}>
              <Forms.Section.Card title="用户限制">
                <Policies.Form.Fields schema="create" include={["maxUsers"]} />
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.metered.includes(MeteredTemplates.ProcessBased) && (
            <Forms.Section.Step
              crumb="进程许可配置"
              fields={[
                "maxProcesses",
                "machineLeasingStrategy",
                "processLeasingStrategy",
              ]}
            >
              <Forms.Section.Card title="基于进程的配置">
                <Policies.Form.Fields
                  schema="create"
                  include={["maxProcesses"]}
                />
                <Forms.Section.Toggled>
                  <Forms.Section.Columns>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={["machineLeasingStrategy"]}
                      />
                    </Forms.Section.Column>
                    <Forms.Section.Column>
                      <Policies.Form.Fields
                        schema="create"
                        include={["processLeasingStrategy"]}
                      />
                    </Forms.Section.Column>
                  </Forms.Section.Columns>
                </Forms.Section.Toggled>
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.metered.includes(MeteredTemplates.LeaseBased) && (
            <Forms.Section.Step
              crumb="租借许可配置"
              fields={[
                "heartbeatDuration",
                "heartbeatBasis",
                "heartbeatCullStrategy",
                "heartbeatResurrectionStrategy",
              ]}
            >
              <Forms.Section.Card title="基于租赁的配置">
                <Forms.Section.Columns>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["heartbeatDuration", "heartbeatBasis"]}
                    />
                  </Forms.Section.Column>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={[
                        "heartbeatCullStrategy",
                        "heartbeatResurrectionStrategy",
                      ]}
                    />
                  </Forms.Section.Column>
                </Forms.Section.Columns>
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.metered.includes(MeteredTemplates.FeatureBased) && (
            <Forms.Section.Step
              crumb="功能授权配置"
              fields={["entitlements.attach", "entitlements.create"]}
            >
              <Forms.Section.Card title="授权项">
                <Policies.Form.Fields
                  schema="create"
                  include={["entitlements.attach", "entitlements.create"]}
                />
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.metered.includes(MeteredTemplates.UsageBased) && (
            <Forms.Section.Step crumb="按用量许可配置" fields={["maxUses"]}>
              <Forms.Section.Card title="使用限制">
                <Policies.Form.Fields schema="create" include={["maxUses"]} />
              </Forms.Section.Card>

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}

          {selection.advanced && (
            <Forms.Section.Step
              crumb="高级配置"
              fields={[
                "strict",
                "floating",
                "usePool",
                "checkInInterval",
                "checkInIntervalCount",
                "authenticationStrategy",
                ...(selection.offline ? (["scheme"] as const) : []),
                "metadata",
              ]}
            >
              <Forms.Section.Card title="高级配置">
                <Forms.Section.Columns>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={[
                        "checkInInterval",
                        "checkInIntervalCount",
                        "authenticationStrategy",
                      ]}
                    />
                  </Forms.Section.Column>
                  <Forms.Section.Column>
                    <Policies.Form.Fields
                      schema="create"
                      include={["strict", "floating", "usePool"]}
                    />
                  </Forms.Section.Column>
                </Forms.Section.Columns>
                <Policies.Form.Fields schema="create" include={["metadata"]} />
              </Forms.Section.Card>

              {selection.offline && (
                <CollapsibleCard
                  title="离线配置"
                  defaultOpen={false}
                  containerClass="m-4 w-auto"
                >
                  <div className="flex flex-col gap-4">
                    <Policies.Form.Fields
                      schema="create"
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
              )}

              <DocumentationLink page="policies" />
            </Forms.Section.Step>
          )}
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}

interface ScratchFormProps {
  form: UseFormReturn<
    Schemas.Policies.CreateFormValues,
    unknown,
    Schemas.Policies.CreateValues
  >
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Schemas.Policies.CreateValues) => void | Promise<void>
  onBack: () => void
  isPending: boolean
  errorMessage?: string
}

function ScratchForm({
  form,
  open,
  onOpenChange,
  onSubmit,
  onBack,
  isPending,
  errorMessage,
}: ScratchFormProps) {
  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog
        open={open}
        onOpenChange={onOpenChange}
        size="fullscreen"
        disableOverlay
      >
        <Forms.Layout.Wizard
          variant="sidebar"
          title="创建新策略"
          onSubmit={onSubmit}
          onBack={onBack}
          isPending={isPending}
          errorMessage={errorMessage}
        >
          <Forms.Section.Step
            crumb="常规属性"
            fields={[
              "name",
              "product.id",
              "authenticationStrategy",
              "metadata",
            ]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={[
                  "name",
                  "product",
                  "authenticationStrategy",
                  "metadata",
                ]}
                fieldVariant="stacking"
              />
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="期限属性"
            fields={[
              "duration",
              "transferStrategy",
              "expirationStrategy",
              "expirationBasis",
              "renewalStrategy",
              "renewalBasis",
            ]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={[
                  "duration",
                  "expirationStrategy",
                  "expirationBasis",
                  "renewalStrategy",
                  "renewalBasis",
                  "transferStrategy",
                ]}
                fieldVariant="stacking"
              />
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="设备绑定属性"
            fields={[
              "requireHeartbeat",
              "heartbeatDuration",
              "heartbeatBasis",
              "heartbeatCullStrategy",
              "heartbeatResurrectionStrategy",
              "maxMachines",
              "maxCores",
              "maxMemory",
              "maxDisk",
              "maxProcesses",
              "machineUniquenessStrategy",
              "machineMatchingStrategy",
              "componentUniquenessStrategy",
              "componentMatchingStrategy",
              "overageStrategy",
              "machineLeasingStrategy",
              "processLeasingStrategy",
            ]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={[
                  "requireHeartbeat",
                  "heartbeatDuration",
                  "heartbeatBasis",
                  "heartbeatCullStrategy",
                  "heartbeatResurrectionStrategy",
                  "maxMachines",
                  "maxCores",
                  "maxMemory",
                  "maxDisk",
                  "machineUniquenessStrategy",
                  "machineMatchingStrategy",
                  "componentUniquenessStrategy",
                  "componentMatchingStrategy",
                  "overageStrategy",
                  "machineLeasingStrategy",
                  "maxProcesses",
                  "processLeasingStrategy",
                ]}
                fieldVariant="stacking"
              />
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="Requirements"
            fields={[
              "strict",
              "floating",
              "protected",
              "usePool",
              "scheme",
              "checkInInterval",
              "checkInIntervalCount",
              "maxUses",
              "maxUsers",
              "maxMachines",
            ]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={[
                  "strict",
                  "floating",
                  "protected",
                  "usePool",
                  "checkInInterval",
                  "checkInIntervalCount",
                  "maxUses",
                  "maxUsers",
                  "maxMachines",
                ]}
                fieldVariant="stacking"
              />

              <Separator className="my-8" />

              <CollapsibleCard
                title="离线配置"
                defaultOpen={false}
                containerClass="w-full"
              >
                <Policies.Form.Fields
                  schema="create"
                  include={["scheme"]}
                  fieldVariant="stacking"
                />
                <Notice variant="warning">
                  <Notice.Title>
                    在此策略上设置加密方案将以加密方式签署其许可证密钥。
                  </Notice.Title>
                  <Notice.Description>
                    这将使嵌入在每个密钥中的数据不可变。对于大多数用例，建议检查许可证文件。许可证文件不需要加密方案。避免将签名密钥与许可证文件结合起来。
                  </Notice.Description>
                </Notice>
              </CollapsibleCard>
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="Scope"
            fields={[
              "requireProductScope",
              "requirePolicyScope",
              "requireMachineScope",
              "requireFingerprintScope",
              "requireComponentsScope",
              "requireUserScope",
              "requireChecksumScope",
              "requireVersionScope",
            ]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={[
                  "requireChecksumScope",
                  "requireComponentsScope",
                  "requireFingerprintScope",
                  "requireMachineScope",
                  "requirePolicyScope",
                  "requireProductScope",
                  "requireUserScope",
                  "requireVersionScope",
                ]}
                fieldVariant="stacking"
              />
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="Entitlements"
            fields={["entitlements.attach", "entitlements.create"]}
          >
            <Forms.Section.Stacking>
              <Policies.Form.Fields
                schema="create"
                include={["entitlements.attach", "entitlements.create"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Stacking>

            <DocumentationLink page="policies" />
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
