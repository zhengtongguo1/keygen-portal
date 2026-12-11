import { useCallback, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import * as Schemas from "@/schemas"
import {
  useCreateLicense,
  useChangeLicenseGroup,
  useChangeLicenseOwner,
  useAttachLicenseUsers,
  useAttachLicenseEntitlements,
} from "@/queries/licenses"
import { useListPolicies, useListPolicyEntitlements } from "@/queries/policies"
import { useCreateEntitlement } from "@/queries/entitlements"
import { useCreateUser } from "@/queries/users"
import { useResourceNavigate } from "@/hooks/use-resource-navigate"

import { settleRelationships } from "@/lib/relationships"
import { settleCreateEntitlements } from "@/lib/entitlements"
import { settleCreateUsers } from "@/lib/users"

import * as keygen from "@/keygen"
import * as Forms from "@/components/forms"
import * as Licenses from "@/components/licenses"
import * as Permissions from "@/components/permissions"
import DocumentationLink from "@/components/documentation-link"

interface CreateLicenseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateLicenseForm({
  open,
  onOpenChange,
}: CreateLicenseFormProps) {
  const form = useForm<
    Schemas.Licenses.CreateFormValues,
    unknown,
    Schemas.Licenses.CreateValues
  >({
    resolver: zodResolver(Schemas.Licenses.CreateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      key: "",
      expiry: null,
      policyId: "",
      suspended: null,
      protected: null,
      maxMachines: null,
      maxProcesses: null,
      maxUsers: null,
      maxCores: null,
      maxMemory: null,
      maxDisk: null,
      maxUses: null,
      groupId: null,
      ownerId: null,
      permissions: null,
      metadata: [],
      entitlements: { attach: [], create: [] },
      users: { attach: [], create: [] },
    },
  })
  const createLicense = useCreateLicense()
  const changeGroup = useChangeLicenseGroup()
  const changeOwner = useChangeLicenseOwner()
  const createUser = useCreateUser()
  const attachUsers = useAttachLicenseUsers()
  const createEntitlement = useCreateEntitlement()
  const attachEntitlements = useAttachLicenseEntitlements()
  const navigateToResource = useResourceNavigate()

  const { data: policies = [] } = useListPolicies()
  const selectedPolicyId = useWatch({ control: form.control, name: "policyId" })
  const selectedPolicy = useMemo(
    () => policies.find((p) => p.id === selectedPolicyId) ?? null,
    [policies, selectedPolicyId],
  )
  const { data: policyEntitlements = [] } = useListPolicyEntitlements(
    selectedPolicyId,
    { limit: 100 },
  )

  const handleSubmit = useCallback(
    async (values: Schemas.Licenses.CreateValues) => {
      const entitlementIds = await settleCreateEntitlements({
        form,
        createMutation: createEntitlement,
        values: values.entitlements,
      })
      if (!entitlementIds) {
        throw new Error("无法创建权利")
      }

      const settledUserIds = await settleCreateUsers({
        form,
        createMutation: createUser,
        values: values.users,
      })
      if (!settledUserIds) {
        throw new Error("创建用户失败")
      }

      const license = await createLicense.mutateAsync({
        ...values,
        entitlements: { attach: [], create: [] },
        users: { attach: [], create: [] },
      })

      const { ownerId, groupId } = values
      const attachEntitlementIds = entitlementIds.filter(
        (id) => !policyEntitlements.some((e) => e.id === id),
      )
      const userIds = settledUserIds.filter((id) => id !== ownerId)

      await settleRelationships({
        message: "已创建许可证",
        steps: [
          ownerId && {
            failure: "未能分配所有者",
            run: () =>
              changeOwner.mutateAsync({ licenseId: license.id, ownerId }),
          },
          groupId && {
            failure: "未能分配分组",
            run: () =>
              changeGroup.mutateAsync({ licenseId: license.id, groupId }),
          },
          attachEntitlementIds.length > 0 && {
            failure: "未能关联授权项",
            run: () =>
              attachEntitlements.mutateAsync({
                licenseId: license.id,
                entitlementIds: attachEntitlementIds,
              }),
          },
          userIds.length > 0 && {
            failure: "未能关联用户",
            run: () =>
              attachUsers.mutateAsync({ licenseId: license.id, userIds }),
          },
        ],
      })

      await navigateToResource(license)
    },
    [
      form,
      policyEntitlements,
      createLicense,
      changeGroup,
      changeOwner,
      createEntitlement,
      attachEntitlements,
      createUser,
      attachUsers,
      navigateToResource,
    ],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onSubmit={handleSubmit}
          isPending={
            createLicense.isPending ||
            changeGroup.isPending ||
            changeOwner.isPending ||
            createEntitlement.isPending ||
            attachEntitlements.isPending ||
            createUser.isPending ||
            attachUsers.isPending
          }
          description="创建新许可证"
          errorMessage="创建许可证失败"
        >
          <Forms.Section.Step
            crumb="常规属性"
            fields={["name", "key", "policyId"]}
          >
            <Forms.Field.Title>
              <Licenses.Form.Fields
                schema="create"
                include={["name"]}
                titleVariant
                fieldVariant="stacking"
                autoFocus="name"
              />
            </Forms.Field.Title>

            <Forms.Section.Card title="一般属性">
              <Forms.Section.Columns>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={["key"]}
                    fieldVariant="stacking"
                  />
                </Forms.Section.Column>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={["policyId"]}
                    fieldVariant="stacking"
                  />
                </Forms.Section.Column>
              </Forms.Section.Columns>
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>

          <Forms.Section.Step crumb="许可证有效期" fields={["expiry"]}>
            <Forms.Section.Card title="许可证到期">
              <Licenses.Form.Fields
                schema="create"
                include={["expiry"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="许可证限制"
            fields={[
              "maxMachines",
              "maxProcesses",
              "maxUsers",
              "maxCores",
              "maxMemory",
              "maxDisk",
              "maxUses",
            ]}
          >
            <Forms.Section.Card title="许可限制">
              <Forms.Section.Columns>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={[
                      "maxUsers",
                      "maxMachines",
                      "maxProcesses",
                      "maxCores",
                    ]}
                    fieldVariant="stacking"
                    selectedPolicy={selectedPolicy}
                  />
                </Forms.Section.Column>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={["maxUses", "maxMemory", "maxDisk"]}
                    fieldVariant="stacking"
                    selectedPolicy={selectedPolicy}
                  />
                </Forms.Section.Column>
              </Forms.Section.Columns>
              <p className="mb-2 text-sm text-content-muted">
                留空以继承策略的限制。设置一个值以覆盖此特定许可证的策略限制。
              </p>
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="关联资源"
            fields={[
              "entitlements.attach",
              "entitlements.create",
              "groupId",
              "ownerId",
              "users.attach",
              "users.create",
            ]}
          >
            <Forms.Section.Card title="关系配置">
              <Licenses.Form.Fields
                schema="create"
                include={["entitlements.attach", "entitlements.create"]}
              />

              <Forms.Section.Columns>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    fieldVariant="stacking"
                    include={["groupId"]}
                  />
                </Forms.Section.Column>

                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    fieldVariant="stacking"
                    include={["ownerId"]}
                  />
                </Forms.Section.Column>
              </Forms.Section.Columns>

              <Licenses.Form.Fields
                schema="create"
                fieldVariant="stacking"
                include={["users.attach", "users.create"]}
              />
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>

          <Forms.Section.Step crumb="许可证权限" fields={["permissions"]}>
            <Forms.Section.Card title="许可权限">
              {keygen.config.isCE ? (
                <Permissions.Upgrade />
              ) : (
                <Licenses.Form.Fields
                  schema="create"
                  include={["permissions"]}
                  fieldVariant="stacking"
                />
              )}
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="其他配置"
            fields={["protected", "suspended", "metadata"]}
          >
            <Forms.Section.Card title="附加配置">
              <Forms.Section.Columns>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={["protected"]}
                    selectedPolicy={selectedPolicy}
                  />
                </Forms.Section.Column>
                <Forms.Section.Column>
                  <Licenses.Form.Fields
                    schema="create"
                    include={["suspended"]}
                    selectedPolicy={selectedPolicy}
                  />
                </Forms.Section.Column>
              </Forms.Section.Columns>

              <Licenses.Form.Fields
                schema="create"
                include={["metadata"]}
                selectedPolicy={selectedPolicy}
              />
            </Forms.Section.Card>

            <DocumentationLink page="licenses" />
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
