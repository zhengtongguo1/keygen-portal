import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate, useSearch, Link } from "@tanstack/react-router"

import { Globe, GlobeLock, Undo2 } from "lucide-react"

import { Button } from "@/components/ui/button"

import * as keygen from "@/keygen"

import * as Schemas from "@/schemas"

import {
  AuthErrorCode,
  OtpMethod,
  OtpMethodInvalidMessages,
  OtpMethodToggleLabels,
  type AuthData,
} from "@/types/auth"

import { useSlide } from "@/hooks/use-slide"
import { useMobile } from "@/hooks/use-mobile"
import { useSession } from "@/hooks/use-session"

import { cn } from "@/lib/utils"
import { toast } from "@/lib/toast"
import { truncator } from "@/lib/truncate"
import { redirectTarget, setPendingRedirect } from "@/lib/auth"
import { getRecentAccounts } from "@/lib/accounts"

import * as Auth from "@/components/auth"
import * as Forms from "@/components/forms"
import * as Motion from "@/components/motion"
import * as Loading from "@/components/loading"
import BackButton from "@/components/back-button"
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

type Step = "email" | "password" | "verify" | "sso"

const STEP_ORDER: readonly Step[] = ["email", "password", "verify", "sso"]

const truncate = truncator("middle", { maxLength: 24 })
const truncateAccount = truncator("middle", { maxLength: 18 })

export default function LoginForm() {
  const navigate = useNavigate()
  const session = useSession()

  const {
    email: emailFromParams,
    redirect,
    env,
  } = useSearch({
    from: "/$accountId/auth/login",
  })

  const [step, direction, setStep] = useSlide<Step>(STEP_ORDER, "email")

  const [email, setEmail] = useState(emailFromParams ?? "")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(false)
  const [ssoRedirectUrl, setSsoRedirectUrl] = useState<string | null>(null)

  async function onSubmit(data: AuthData, remember: boolean) {
    const { userId, accountId } = await keygen.login(data, {
      remember,
      environment: env,
    })

    session.setUser(userId)

    if (redirect) {
      void navigate(redirectTarget(redirect))
      return
    }

    void navigate({
      to: "/$accountId/app",
      params: { accountId },
    })
  }

  return (
    <Motion.Slide direction={direction} className="flex w-full justify-center">
      {step === "password" ? (
        <PasswordStep
          key="password"
          email={email}
          onOtpRequired={(value, rememberValue) => {
            setPassword(value)
            setRemember(rememberValue)
            setStep("verify")
          }}
          onAuthenticated={onSubmit}
          onBack={() => setStep("email")}
        />
      ) : step === "verify" ? (
        <VerifyStep
          key="verify"
          email={email}
          password={password}
          remember={remember}
          onAuthenticated={onSubmit}
          onPasswordInvalid={() => setStep("password")}
          onBack={() => setStep("email")}
        />
      ) : step === "sso" ? (
        <SsoStep
          key="sso"
          redirectUrl={ssoRedirectUrl}
          onCancel={() => {
            setSsoRedirectUrl(null)
            setStep("email")
          }}
        />
      ) : (
        <EmailStep
          key="email"
          email={email}
          onPasswordRequired={(value) => {
            setEmail(value)
            setStep("password")
          }}
          onSsoRequired={(value, url) => {
            setEmail(value)
            setSsoRedirectUrl(url)
            setStep("sso")
          }}
          onBack={() => navigate({ to: "/auth", search: { redirect, env } })}
        />
      )}
    </Motion.Slide>
  )
}

function EmailStep({
  email,
  onPasswordRequired,
  onSsoRequired,
  onBack,
}: {
  email: string
  onPasswordRequired: (email: string) => void
  onSsoRequired: (email: string, redirectUrl: string) => void
  onBack: () => void
}) {
  const isMobile = useMobile()
  const { redirect, env } = useSearch({ from: "/$accountId/auth/login" })
  const [environmentOpen, setEnvironmentOpen] = useState(false)
  const accountLabel = useMemo(() => {
    const id = keygen.config.id
    const recent = getRecentAccounts().find(
      (account) => account.id === id || account.slug === id,
    )

    return truncateAccount(recent?.name || id)
  }, [])

  const form = useForm<Schemas.Auth.LoginValues>({
    resolver: zodResolver(Schemas.Auth.LoginSchema),
    mode: "onChange",
    defaultValues: { email },
  })

  async function onSubmit({ email }: Schemas.Auth.LoginValues) {
    try {
      const { errors } = await keygen.authenticate({ email, environment: env })

      if (!errors?.length) {
        throw new Error("服务不可用。")
      }

      const err = errors[0] as {
        code: AuthErrorCode
        detail?: string
        links?: { redirect?: string | null }
      }

      switch (err.code) {
        case AuthErrorCode.PasswordRequired:
          onPasswordRequired(email)
          break
        case AuthErrorCode.SsoRequired:
          if (err.links?.redirect) {
            onSsoRequired(email, err.links.redirect)
          } else {
            toast({
              message: "单点登录不可用。",
              variant: "error",
            })
          }
          break
        case AuthErrorCode.EmailInvalid:
          form.setError("email", {
            type: "manual",
            message: "电子邮箱地址无效。请再试一次。",
          })
          break
        case AuthErrorCode.EnvironmentInvalid:
          toast({
            message: "未找到环境。",
            variant: "error",
          })
          break
        case AuthErrorCode.EnvironmentNotSupported:
          toast({
            message: "环境不可用。",
            variant: "error",
          })
          break
        case AuthErrorCode.SsoNotSupported:
        case AuthErrorCode.SsoAccountNotFound:
        case AuthErrorCode.SsoUserNotAllowed:
        case AuthErrorCode.SsoUserNotFound:
        case AuthErrorCode.SsoUserInvalid:
        case AuthErrorCode.SsoEnvironmentNotFound:
        case AuthErrorCode.SsoStateMissing:
        case AuthErrorCode.SsoStateInvalid:
        case AuthErrorCode.SsoSessionInvalid:
          toast({
            message: "单点登录不可用。",
            variant: "error",
          })
          break
        default:
          throw new Error(err.detail)
      }
    } catch (error) {
      console.error(error)
      toast({
        message: "服务不可用。请稍后重试。",
        variant: "error",
      })
    }
  }

  const { isSubmitting } = form.formState

  return (
    <Forms.Provider form={form} guard={false}>
      <Forms.Container.Page>
        <section className="flex w-80 flex-col justify-center">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void form.handleSubmit(onSubmit)(e)
            }}
            noValidate
            className="my-3 w-full space-y-7"
          >
            {!keygen.config.hasFixedAccount && <BackButton onClick={onBack} />}
            <Forms.Section.Header variant="auth" className="mb-1">
              登录您的账户
            </Forms.Section.Header>

            {(!keygen.config.hasFixedAccount || !keygen.config.isCE) && (
              <div className="space-x-1 text-sm text-content-subdued select-none">
                {!keygen.config.hasFixedAccount && (
                  <>
                    正在登录{" "}
                    {isMobile ? (
                      <Popover>
                        <PopoverTrigger onClick={(e) => e.stopPropagation()}>
                          <span className="inline-flex cursor-pointer items-center rounded-sm bg-content-subdued/30 px-1 py-0.5 font-mono text-content-muted">
                            {accountLabel}
                            <Undo2 className="ml-1 inline size-3" />
                          </span>
                        </PopoverTrigger>
                        <PopoverContent
                          sideOffset={4}
                          className="max-w-56 bg-background-4 text-content-muted"
                        >
                          <strong>账户不正确？</strong>
                          <br />
                          <Link
                            to="/auth"
                            search={{ redirect, env }}
                            className="text-primary"
                          >
                            切换其他选项。
                          </Link>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to="/auth"
                            search={{ redirect, env }}
                            className="inline-flex cursor-pointer items-center rounded-sm bg-content-subdued/30 px-1 py-0.5 font-mono text-content-muted"
                          >
                            {accountLabel}
                            <Undo2 className="ml-1 inline size-3" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          align="start"
                          sideOffset={4}
                          className="max-w-56 bg-background-4 text-wrap text-content-muted"
                        >
                          <strong>账户不正确？</strong> 切换其他选项。
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </>
                )}
                {!keygen.config.isCE && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="切换环境"
                        onClick={() => setEnvironmentOpen(true)}
                        className={cn(
                          "inline-flex h-6 cursor-pointer items-center rounded-sm px-1.5 py-0.5 align-bottom",
                          env
                            ? "bg-warning/30 text-warning"
                            : "bg-content-subdued/15 text-content-subdued/75",
                        )}
                      >
                        {env ? (
                          <GlobeLock className="size-3" />
                        ) : (
                          <Globe className="size-3" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      align="start"
                      sideOffset={4}
                      className="max-w-56 bg-background-4 text-wrap text-content-muted"
                    >
                      <strong>Environment:</strong>{" "}
                      {env ? (
                        <span className="font-mono">{truncate(env)}</span>
                      ) : (
                        "全局"
                      )}
                      <br />
                      <strong>环境不对？</strong> 切换其他选项。
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}

            <Auth.Form.Fields include={["email"]} autoFocus="email" />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loading.Dots className="bg-background" />
              ) : (
                "继续"
              )}
            </Button>
          </form>

          {!keygen.config.isCE && (
            <Auth.Dialog.Environment
              open={environmentOpen}
              onOpenChange={setEnvironmentOpen}
            />
          )}
        </section>
      </Forms.Container.Page>
    </Forms.Provider>
  )
}

function PasswordStep({
  email,
  onOtpRequired,
  onAuthenticated,
  onBack,
}: {
  email: string
  onOtpRequired: (password: string, remember: boolean) => void
  onAuthenticated: (data: AuthData, remember: boolean) => Promise<void>
  onBack: () => void
}) {
  const isMobile = useMobile()
  const { env } = useSearch({ from: "/$accountId/auth/login" })
  const emailLabel = truncate(email)

  const form = useForm<Schemas.Auth.PasswordValues>({
    resolver: zodResolver(Schemas.Auth.PasswordSchema),
    mode: "onChange",
    defaultValues: { password: "", remember: true },
  })

  async function onSubmit({ password, remember }: Schemas.Auth.PasswordValues) {
    try {
      const { data, errors } = await keygen.authenticate({
        email,
        password,
        environment: env,
      })

      if (errors?.length) {
        const { code } = errors[0] as unknown as { code: AuthErrorCode }

        switch (code) {
          case AuthErrorCode.PasswordInvalid:
            form.setError("password", {
              type: "manual",
              message: "密码无效。请再试一次。",
            })
            break
          case AuthErrorCode.OtpRequired:
            onOtpRequired(password, remember)
            break
          default:
            throw new Error(errors[0]?.detail)
        }

        return
      }

      await onAuthenticated(data!, remember)
    } catch (error) {
      console.error(error)
      toast({
        message: "服务不可用。请稍后重试。",
        variant: "error",
      })
      onBack()
    }
  }

  const { isSubmitting } = form.formState

  return (
    <Forms.Provider form={form} guard={false}>
      <Forms.Container.Page>
        <section className="flex w-80 flex-col justify-center">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void form.handleSubmit(onSubmit)(e)
            }}
            noValidate
            className="my-3 space-y-7"
          >
            <BackButton onClick={onBack} />
            <Forms.Section.Header variant="auth" className="mb-1">
              输入您的密码
            </Forms.Section.Header>

            <div className="space-x-1 text-sm text-content-subdued select-none">
              登录邮箱{" "}
              {isMobile ? (
                <Popover>
                  <PopoverTrigger onClick={(e) => e.stopPropagation()}>
                    <span className="inline-flex cursor-pointer items-center rounded-sm bg-content-subdued/30 px-1 py-0.5 font-mono text-content-muted">
                      {emailLabel}
                      <Undo2 className="ml-1 inline size-3" />
                    </span>
                  </PopoverTrigger>
                  <PopoverContent
                    sideOffset={4}
                    className="max-w-56 bg-background-4 text-content-muted"
                  >
                    <strong>电子邮箱地址不正确？</strong>
                    <br />
                    <button
                      className="cursor-pointer text-primary"
                      type="button"
                      onClick={onBack}
                    >
                      切换其他选项。
                    </button>
                  </PopoverContent>
                </Popover>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="inline-flex cursor-pointer items-center rounded-sm bg-content-subdued/30 px-1 py-0.5 font-mono text-content-muted"
                      type="button"
                      onClick={onBack}
                    >
                      {emailLabel}
                      <Undo2 className="ml-1 inline size-3" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    align="start"
                    sideOffset={4}
                    className="max-w-56 bg-background-4 text-wrap text-content-muted"
                  >
                    <strong>电子邮箱地址不正确？</strong> 切换其他选项。
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            <div className="space-y-2">
              <Auth.Form.Fields include={["password"]} autoFocus="password" />
              <Button
                variant="link"
                size="link"
                asChild
                className={cn(
                  isSubmitting
                    ? "pointer-events-none text-content-disabled"
                    : "pointer-events-auto text-secondary",
                  "w-fit",
                )}
              >
                <Link
                  to="/$accountId/auth/forgot"
                  params={{ accountId: keygen.config.id }}
                  search={{ email, env }}
                >
                  忘记密码？
                </Link>
              </Button>
            </div>

            <Auth.Form.Fields include={["remember"]} />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loading.Dots className="bg-background" />
              ) : (
                "登录"
              )}
            </Button>
          </form>
        </section>
      </Forms.Container.Page>
    </Forms.Provider>
  )
}

function VerifyStep({
  email,
  password,
  remember,
  onAuthenticated,
  onPasswordInvalid,
  onBack,
}: {
  email: string
  password: string
  remember: boolean
  onAuthenticated: (data: AuthData, remember: boolean) => Promise<void>
  onPasswordInvalid: () => void
  onBack: () => void
}) {
  const { env } = useSearch({ from: "/$accountId/auth/login" })
  const [otpMethod, setOtpMethod] = useState<OtpMethod>(OtpMethod.Totp)

  const form = useForm<Schemas.Auth.VerifyValues>({
    resolver:
      otpMethod === OtpMethod.BackupCode
        ? zodResolver(Schemas.Auth.BackupCodeSchema)
        : zodResolver(Schemas.Auth.VerifySchema),
    defaultValues: { otp: "" },
  })

  function toggleOtpMethod() {
    form.reset()
    setOtpMethod(
      otpMethod === OtpMethod.Totp ? OtpMethod.BackupCode : OtpMethod.Totp,
    )
  }

  async function onSubmit({ otp }: Schemas.Auth.VerifyValues) {
    try {
      const { data, errors } = await keygen.authenticate({
        email,
        password,
        otp,
        environment: env,
      })

      if (errors?.length) {
        const { code } = errors[0] as unknown as { code: AuthErrorCode }

        switch (code) {
          case AuthErrorCode.OtpInvalid:
            form.setError("otp", {
              type: "manual",
              message: OtpMethodInvalidMessages[otpMethod],
            })
            if (otpMethod === OtpMethod.Totp) {
              form.setValue("otp", "")
            }
            break
          case AuthErrorCode.PasswordInvalid:
            toast({
              message: "密码无效。请再试一次。",
              variant: "error",
            })
            onPasswordInvalid()
            break
          default:
            throw new Error(errors[0]?.detail)
        }

        return
      }

      await onAuthenticated(data!, remember)
    } catch (error) {
      console.error(error)
      toast({
        message: "服务不可用。请稍后重试。",
        variant: "error",
      })
      onBack()
    }
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Forms.Provider form={form} guard={false}>
      <Forms.Container.Page>
        <section className="flex w-80 flex-col justify-center">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void form.handleSubmit(onSubmit)(e)
            }}
            noValidate
            className="my-3 space-y-7"
          >
            <BackButton label="返回登录" onClick={onBack} />
            <Forms.Section.Header variant="auth">
              {otpMethod === OtpMethod.BackupCode
                ? "输入备份代码"
                : "输入您的验证码"}
            </Forms.Section.Header>
            <p className="text-sm text-content-muted">
              {otpMethod === OtpMethod.BackupCode
                ? "输入启用 2FA 时保存的备份代码之一。"
                : "请输入双重身份验证应用中显示的验证码。"}
            </p>

            <div className="space-y-2">
              {otpMethod === OtpMethod.Totp && isSubmitting ? (
                <div className="flex h-15 items-center justify-center">
                  <Loading.Dots />
                </div>
              ) : (
                <Auth.Form.Fields
                  include={[
                    otpMethod === OtpMethod.BackupCode ? "backupCode" : "otp",
                  ]}
                  onOtpComplete={(value) => {
                    form.setValue("otp", value, { shouldValidate: true })
                    void form.handleSubmit(onSubmit)()
                  }}
                />
              )}
              <Button
                type="button"
                variant="link"
                size="link"
                className="w-fit"
                disabled={isSubmitting}
                onClick={toggleOtpMethod}
              >
                {OtpMethodToggleLabels[otpMethod]}
              </Button>
            </div>

            {otpMethod === OtpMethod.BackupCode && (
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loading.Dots className="bg-background" />
                ) : (
                  "登录"
                )}
              </Button>
            )}
          </form>
        </section>
      </Forms.Container.Page>
    </Forms.Provider>
  )
}

function SsoStep({
  redirectUrl,
  onCancel,
}: {
  redirectUrl: string | null
  onCancel: () => void
}) {
  const [loading, setLoading] = useState(false)
  const { redirect } = useSearch({ from: "/$accountId/auth/login" })

  function onContinue() {
    if (!redirectUrl) return

    setLoading(true)
    if (redirect) setPendingRedirect(redirect)
    window.location.href = redirectUrl
  }

  return (
    <section className="flex w-80 flex-col justify-center">
      <div className="space-y-4">
        <BackButton onClick={onCancel} />
        <Forms.Section.Header variant="auth">需要单点登录</Forms.Section.Header>
        <p className="text-sm text-content-muted">
          <b>您的组织需要单点登录。</b>{" "}
          您将被重定向到您组织的身份提供商进行身份验证。
        </p>

        <div className="mt-8 flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="flex-1"
            disabled={loading}
            onClick={onCancel}
          >
            取消
          </Button>
          <Button
            type="button"
            size="lg"
            className="flex-1"
            autoFocus
            disabled={loading}
            onClick={onContinue}
          >
            {loading ? (
              <Loading.Dots className="bg-background" />
            ) : (
              "继续使用 IdP"
            )}
          </Button>
        </div>
      </div>
    </section>
  )
}
