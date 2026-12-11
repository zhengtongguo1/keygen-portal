import { useState, useCallback } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useParams } from "@tanstack/react-router"
import { differenceInSeconds, parseISO } from "date-fns"

import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form"

import * as Schemas from "@/schemas"

import {
  SigningAlgorithm,
  SigningAlgorithmLabels,
  TtlMode,
  TtlModeLabels,
} from "@/types/files"

import { toast } from "@/lib/toast"
import { downloadBlob } from "@/lib/download"
import { formatTtlLabel } from "@/lib/licenses"
import { SECONDS_PER_DAY } from "@/lib/temporal"

import { useGetLicense } from "@/queries/licenses"
import { useGetMachine, useCheckOutMachine } from "@/queries/machines"

import * as Forms from "@/components/forms"
import MultiSelect from "@/components/multi-select"
import SigningAlgorithmOptions from "@/components/signing-algorithm-options"

import { useSigningAlgorithms } from "@/hooks/use-signing-algorithms"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

import { copyToClipboard } from "@/lib/clipboard"

import GuardModal from "@/components/guard-modal"
import DurationInput from "@/components/duration-input"

const INCLUDE_OPTIONS = [
  { value: "license.entitlements", label: "授权项" },
  { value: "components", label: "组件" },
  { value: "license", label: "许可证" },
  { value: "license.product", label: "产品" },
  { value: "license.policy", label: "策略" },
  { value: "owner", label: "所有者" },
  { value: "license.users", label: "用户" },
  { value: "group", label: "分组" },
]

interface CheckOutMachineFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CheckOutMachineForm({
  open,
  onOpenChange,
}: CheckOutMachineFormProps) {
  const { id } = useParams({ from: "/$accountId/app/machines/$id" })
  const machine = useGetMachine(id)
  const license = useGetLicense(
    machine.data?.relationships.license?.data?.id ?? "",
  )
  const checkOutMachine = useCheckOutMachine(id)

  const expiry = license.data?.attributes.expiry
  const expiryTtl = expiry
    ? differenceInSeconds(parseISO(expiry), new Date())
    : null

  const { defaultAlgorithm } = useSigningAlgorithms()

  const [showResult, setShowResult] = useState(false)
  const [certificate, setCertificate] = useState("")

  const form = useForm<
    Schemas.Machines.CheckOutFormValues,
    unknown,
    Schemas.Machines.CheckOutValues
  >({
    resolver: zodResolver(Schemas.Machines.CheckOutSchema),
    mode: "onChange",
    defaultValues: {
      ttlMode: TtlMode.Default,
      encryptEnabled: false,
      include: [],
      ttl: SECONDS_PER_DAY * 30,
    },
  })

  const ttlMode = useWatch({ control: form.control, name: "ttlMode" })
  const encryptEnabled = useWatch({
    control: form.control,
    name: "encryptEnabled",
  })
  const include =
    useWatch({
      control: form.control,
      name: "include",
    }) ?? []
  const ttl = useWatch({ control: form.control, name: "ttl" }) ?? null
  // an unset algorithm falls back to the account's default signing algorithm
  const algorithm =
    useWatch({ control: form.control, name: "algorithm" }) ?? defaultAlgorithm

  const handleCheckOut = useCallback(
    (values: Schemas.Machines.CheckOutValues) => {
      const ttl = values.ttlMode === TtlMode.Expiry ? expiryTtl : values.ttl

      checkOutMachine.mutate(
        { ...values, ttl, algorithm },
        {
          onSuccess: (machineFile) => {
            setCertificate(machineFile.attributes.certificate)
            setShowResult(true)
          },
          onError: () => {
            toast({
              message: "检出设备失败",
              variant: "error",
            })
          },
        },
      )
    },
    [checkOutMachine, expiryTtl, algorithm],
  )

  const handleOpenChange = useCallback(
    (value: boolean) => {
      onOpenChange(value)
      if (!value) {
        setShowResult(false)
        setCertificate("")
      }
    },
    [onOpenChange],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Overlay open={open} onOpenChange={handleOpenChange} />

      {!showResult && (
        <Forms.Container.Dialog
          open={open}
          onOpenChange={handleOpenChange}
          disableOverlay
        >
          <Forms.Layout.Wizard
            onSubmit={handleCheckOut}
            autoClose={false}
            isPending={checkOutMachine.isPending}
            submitLabel="结账机"
            description="检查设备"
          >
            <Forms.Section.Step crumb="包含关联资源" fields={["include"]}>
              <Forms.Section.Card title="关联">
                <FormField
                  control={form.control}
                  name="include"
                  render={({ field }) => (
                    <FormItem>
                      <Forms.Field.Header
                        label="关联"
                        variant="stacking"
                        tooltip="选择要包含在设备文件中的资源关系（如果有）。"
                      >
                        <FormControl>
                          <MultiSelect
                            value={field.value ?? []}
                            onChange={(value) => field.onChange(value ?? [])}
                            options={INCLUDE_OPTIONS}
                            placeholder="选择关系..."
                          />
                        </FormControl>
                      </Forms.Field.Header>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Section.Card>
            </Forms.Section.Step>

            <Forms.Section.Step crumb="有效期" fields={["ttlMode", "ttl"]}>
              <Forms.Section.Card title="生存时间">
                <FormField
                  control={form.control}
                  name="ttlMode"
                  render={({ field }) => (
                    <FormItem>
                      <Forms.Field.Header
                        label="TTL"
                        variant="stacking"
                        tooltip="生存时间 (TTL) 定义设备文件过期之前的时间。如果未设置 TTL，则设备文件的 TTL 将默认为 30 天。"
                      >
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            const mode = value as TtlMode
                            if (mode === TtlMode.Expiry) {
                              form.setValue("ttl", expiryTtl)
                            } else if (mode === TtlMode.None) {
                              form.setValue("ttl", null)
                            } else {
                              form.resetField("ttl")
                            }
                            field.onChange(mode)
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(TtlMode).map((mode) => (
                              <SelectItem key={mode} value={mode}>
                                {TtlModeLabels[mode]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Forms.Field.Header>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ttl"
                  render={({ field }) => (
                    <FormItem>
                      <Forms.Field.Header
                        label="持续时间"
                        variant="stacking"
                        tooltip="为设备文件设置自定义 TTL 持续时间。"
                      >
                        <FormControl>
                          <DurationInput
                            value={field.value}
                            onChange={field.onChange}
                            units={["days", "weeks", "months", "years"]}
                            disabled={ttlMode !== TtlMode.Custom}
                            disabledTooltip="启用自定义有效期后即可设置此字段。"
                          />
                        </FormControl>
                      </Forms.Field.Header>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Section.Card>
            </Forms.Section.Step>

            <Forms.Section.Step
              crumb="其他配置"
              fields={["encrypt", "algorithm"]}
            >
              <Forms.Section.Card title="附加选项">
                <FormField
                  control={form.control}
                  name="encryptEnabled"
                  render={({ field }) => (
                    <FormItem>
                      <Forms.Field.Header
                        label="加密设备文件"
                        variant="inline"
                        tooltip="加密为您的离线许可系统增加了另一层安全性。"
                      >
                        <FormControl>
                          <Checkbox
                            checked={!!field.value}
                            onCheckedChange={(value) => field.onChange(!!value)}
                          />
                        </FormControl>
                      </Forms.Field.Header>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="algorithm"
                  render={({ field }) => (
                    <FormItem>
                      <Forms.Field.Header
                        label="签名算法"
                        variant="stacking"
                        tooltip="用于签署设备文件的加密算法。"
                      >
                        <FormControl>
                          <Select
                            value={field.value ?? defaultAlgorithm}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SigningAlgorithmOptions />
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </Forms.Field.Header>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Forms.Section.Card>

              <div className="space-y-2 px-8 text-sm text-content-subdued">
                <p>
                  检查设备将生成设备文件，该文件可以在离线/气隙环境中解码和使用。
                </p>
                <ul className="list-inside list-disc space-y-2">
                  <li>
                    您当前正在查看 {encryptEnabled ? "加密的" : "未加密的"}{" "}
                    设备文件，签名为{" "}
                    {SigningAlgorithmLabels[algorithm as SigningAlgorithm] ??
                      algorithm}
                    {encryptEnabled && " 并使用 AES-256-GCM 加密"}.
                  </li>
                  {include.length > 0 && (
                    <li>设备文件中将包含以下关系： {include.join(", ")}.</li>
                  )}
                  <li>
                    {ttlMode === TtlMode.Custom
                      ? `设备文件的有效期为 ${formatTtlLabel(ttl)}。`
                      : ttlMode === TtlMode.Expiry
                        ? "设备文件的有效期与许可证一致。"
                        : ttlMode === TtlMode.None
                          ? "设备文件的有效期不受限制。"
                          : "它的默认 TTL 为 30 天。"}
                  </li>
                </ul>
              </div>
            </Forms.Section.Step>
          </Forms.Layout.Wizard>
        </Forms.Container.Dialog>
      )}

      {showResult && (
        <GuardModal
          open={open}
          onOpenChange={handleOpenChange}
          title="结账总结"
          warning={
            "Once this modal is closed, the machine file cannot be read again.\nPlease download the file and store it in a safe location before continuing."
          }
          acknowledgment="我已了解，或已下载或复制设备文件。"
          action={{
            label: "下载文件",
            onClick: () => downloadBlob(certificate, `machine-${id}.lic`),
          }}
        >
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                void copyToClipboard(certificate)
              }}
              className="absolute top-3 right-3 z-10 h-7 w-7"
            >
              <Copy className="size-3.5" />
            </Button>

            <ScrollArea className="h-64 rounded border border-accent">
              <pre className="p-3 font-mono text-sm leading-snug break-all whitespace-pre-wrap">
                {certificate}
              </pre>
            </ScrollArea>
          </div>
        </GuardModal>
      )}
    </Forms.Provider>
  )
}
