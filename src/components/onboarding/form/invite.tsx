import { useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import * as Schemas from "@/schemas"
import { UserRole } from "@/types/users"

import { useCreateUser, useForgotPassword } from "@/queries/users"

import { usePermissions } from "@/hooks/use-permissions"

import * as fathom from "@/fathom"

import { toast } from "@/lib/toast"
import { settleInviteUsers } from "@/lib/users"
import { permissionsForRole } from "@/lib/permissions"

import * as Forms from "@/components/forms"
import * as Users from "@/components/users"
import { Notice } from "@/components/notice"
import DocumentationLink from "@/components/documentation-link"

interface InviteOnboardingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function InviteOnboardingForm({
  open,
  onOpenChange,
}: InviteOnboardingFormProps) {
  const { permissions: currentPermissions } = usePermissions()

  const form = useForm<
    Schemas.Users.InvitesFormValues,
    unknown,
    Schemas.Users.InvitesValues
  >({
    resolver: zodResolver(Schemas.Users.InvitesSchema),
    mode: "onChange",
    defaultValues: {
      invites: [
        {
          email: "",
          firstName: null,
          lastName: null,
          role: UserRole.Admin,
          permissions: permissionsForRole(currentPermissions, UserRole.Admin),
        },
      ],
    },
  })

  const createUser = useCreateUser()
  const resetPassword = useForgotPassword()

  const handleSubmit = useCallback(
    async (values: Schemas.Users.InvitesValues) => {
      const invited = await settleInviteUsers({
        form,
        values: values.invites,
        createMutation: createUser,
        resetMutation: resetPassword,
      })

      if (!invited) {
        throw new Error("邀请团队成员失败")
      }

      toast({
        message: invited.length === 1 ? "邀请已发送" : "已发送邀请",
        variant: "success",
      })
      fathom.track("onboarding: invite completed")
    },
    [form, createUser, resetPassword],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onSubmit={handleSubmit}
          isPending={createUser.isPending || resetPassword.isPending}
          description="邀请团队成员"
          errorMessage="邀请团队成员失败"
          submitLabel="提交"
        >
          <Forms.Section.Step crumb="邀请团队成员" fields={["invites"]}>
            <div className="flex flex-col gap-4 p-6">
              <Notice className="max-w-3xl">
                <Notice.Title>团队成员获得自己的登录凭据和权限。</Notice.Title>
                <Notice.Description>
                  拥有单独的内部用户有助于管理您的产品、策略和许可证，而无需授予他们完全的管理访问权限。受邀的团队成员将收到一封电子邮件以设置密码。您也可以稍后从“团队”页面执行此操作。
                </Notice.Description>
              </Notice>

              <Users.Form.Fields schema="invites" include={["invites"]} />

              <DocumentationLink page="users" />
            </div>
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
