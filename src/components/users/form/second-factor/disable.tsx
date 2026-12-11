import { useCallback, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form"

import * as Schemas from "@/schemas"

import { useDisableSecondFactor } from "@/queries/second-factors"

import { toast } from "@/lib/toast"

import { OtpMethod, OtpMethodToggleLabels } from "@/types/auth"
import { type SecondFactor } from "@/types/second-factors"

import * as Forms from "@/components/forms"
import OtpInput from "@/components/otp-input"

const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter a 6-digit code"),
})

type OtpValues = z.infer<typeof otpSchema>

interface DisableSecondFactorFormProps {
  factor: SecondFactor
  onClose: () => void
}

export default function DisableSecondFactorForm({
  factor,
  onClose,
}: DisableSecondFactorFormProps) {
  const disableSecondFactor = useDisableSecondFactor()
  const [otpMethod, setOtpMethod] = useState<OtpMethod>(OtpMethod.Totp)

  const form = useForm<OtpValues>({
    resolver:
      otpMethod === OtpMethod.BackupCode
        ? zodResolver(Schemas.Auth.BackupCodeSchema)
        : zodResolver(otpSchema),
    mode: "onChange",
    defaultValues: { otp: "" },
  })

  function toggleOtpMethod() {
    form.reset()
    setOtpMethod(
      otpMethod === OtpMethod.Totp ? OtpMethod.BackupCode : OtpMethod.Totp,
    )
  }

  const handleSubmit = useCallback(
    async (values: OtpValues) => {
      await disableSecondFactor.mutateAsync({
        id: factor.id,
        otp: values.otp,
      })
      onClose()
      toast({
        message: "禁用双重身份验证",
        variant: "success",
      })
    },
    [disableSecondFactor, factor.id, onClose],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Page>
        <Forms.Layout.Sheet
          title="停用双重身份验证"
          onSubmit={handleSubmit}
          errorMessage="无法停用双重身份验证"
          isPending={disableSecondFactor.isPending}
          submitLabel="停用"
          onClose={onClose}
          inline
        >
          <Forms.Section.Stacking>
            <p className="text-sm text-content-muted">
              {otpMethod === OtpMethod.BackupCode
                ? "输入启用双重身份验证时保存的备份代码之一。"
                : "输入您的身份验证器应用程序生成的 6 位验证码。"}
            </p>
            <div className="space-y-2">
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      {otpMethod === OtpMethod.BackupCode ? (
                        <Input
                          {...field}
                          autoFocus
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder="输入备份代码..."
                          className="font-mono"
                        />
                      ) : (
                        <OtpInput
                          value={field.value}
                          onChange={field.onChange}
                          autoFocus
                        />
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="link"
                size="link"
                className="w-fit"
                disabled={disableSecondFactor.isPending}
                onClick={toggleOtpMethod}
              >
                {OtpMethodToggleLabels[otpMethod]}
              </Button>
            </div>
          </Forms.Section.Stacking>
        </Forms.Layout.Sheet>
      </Forms.Container.Page>
    </Forms.Provider>
  )
}
