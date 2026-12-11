import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Separator } from "@/components/ui/separator"

import { UserRole } from "@/types/users"

import { useCreateUser, useForgotPassword } from "@/queries/users"

import { usePermissions } from "@/hooks/use-permissions"

import { cn } from "@/lib/utils"
import { toast } from "@/lib/toast"
import { permissionsForRole } from "@/lib/permissions"

import * as Schemas from "@/schemas"

import * as keygen from "@/keygen"
import * as Users from "@/components/users"
import * as Forms from "@/components/forms"
import * as Permissions from "@/components/permissions"
import { Notice } from "@/components/notice"

interface InviteUserFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function InviteUserForm({
  open,
  onOpenChange,
}: InviteUserFormProps) {
  const createUser = useCreateUser()
  const resetPassword = useForgotPassword()

  const { permissions: currentPermissions } = usePermissions()

  const form = useForm<Schemas.Users.InviteValues>({
    resolver: zodResolver(Schemas.Users.InviteSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      role: UserRole.Admin,
      permissions: permissionsForRole(currentPermissions, UserRole.Admin),
    },
  })

  const handleSubmit = async (values: Schemas.Users.InviteValues) => {
    await createUser.mutateAsync(values)
    await resetPassword.mutateAsync({ email: values.email })
    toast({ message: "邀请已发送", variant: "success" })
  }

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Sheet
          title="邀请团队成员"
          onSubmit={handleSubmit}
          errorMessage="发送邀请失败"
          submitLabel="发送邀请"
          isPending={createUser.isPending || resetPassword.isPending}
          className={cn(keygen.config.isCE ? "md:h-[70vh]!" : "md:h-[54vh]!")}
        >
          <Forms.Section.Columns>
            <Forms.Section.Column>
              <Users.Form.Fields
                include={["email", "internalRole"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Column>
            <Forms.Section.Column>
              <Users.Form.Fields
                include={["firstName", "lastName"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Column>
          </Forms.Section.Columns>

          <Separator dashed className="my-8" />

          {keygen.config.isCE ? (
            <Permissions.Upgrade />
          ) : (
            <>
              <Users.Form.Fields
                schema="invite"
                include={["internalPermissions"]}
                fieldVariant="stacking"
              />

              <Notice className="mt-4">
                <Notice.Title>
                  新团队成员开始时拥有与您相同的权限。
                </Notice.Title>
                <Notice.Description>
                  我们建议将这些权限缩小到仅该团队成员需要的范围。门户访问所需的权限已被标记，删除它们会将团队成员锁定在门户之外。
                </Notice.Description>
              </Notice>
            </>
          )}
        </Forms.Layout.Sheet>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
