import { useCallback, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useParams } from "@tanstack/react-router"

import { Separator } from "@/components/ui/separator"

import * as Schemas from "@/schemas"
import {
  useGetLicense,
  useCreateLicense,
  useChangeLicenseGroup,
  useChangeLicenseOwner,
  useListLicenseUsers,
  useAttachLicenseUsers,
  useListLicenseEntitlements,
  useAttachLicenseEntitlements,
} from "@/queries/licenses"
import { useGetPolicy, useListPolicyEntitlements } from "@/queries/policies"
import { useCreateEntitlement } from "@/queries/entitlements"
import { useGetUser, useCreateUser } from "@/queries/users"
import { useGetGroup } from "@/queries/groups"
import { useResourceNavigate } from "@/hooks/use-resource-navigate"
import { useAccountDefaultLicensePermissions } from "@/hooks/use-account-default-license-permissions"

import { LicenseMode } from "@/types/licenses"

import { settleRelationships } from "@/lib/relationships"
import { settleCreateEntitlements } from "@/lib/entitlements"
import { settleCreateUsers } from "@/lib/users"

import * as keygen from "@/keygen"
import * as Forms from "@/components/forms"
import * as Licenses from "@/components/licenses"
import * as Permissions from "@/components/permissions"

interface DuplicateLicenseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DuplicateLicenseForm({
  open,
  onOpenChange,
}: DuplicateLicenseFormProps) {
  const { id } = useParams({ from: "/$accountId/app/licenses/$id" })
  const { data: license } = useGetLicense(id)
  const { data: licenseEntitlements = [] } = useListLicenseEntitlements(
    license?.id ?? "",
    { limit: 100 },
  )
  const { data: licenseUsers = [] } = useListLicenseUsers(license?.id ?? "", {
    limit: 100,
  })
  const sourcePolicyId = license?.relationships.policy?.data?.id ?? null
  const sourceGroupId = license?.relationships.group?.data?.id ?? null
  const sourceOwnerId = license?.relationships.owner?.data?.id ?? null
  const { data: sourcePolicy } = useGetPolicy(sourcePolicyId ?? "")
  const { data: sourcePolicyEntitlements = [] } = useListPolicyEntitlements(
    sourcePolicyId ?? "",
    { limit: 100 },
  )
  const { data: sourceGroup } = useGetGroup(sourceGroupId ?? "")
  const { data: sourceOwner } = useGetUser(sourceOwnerId ?? "")
  const attachedLicenseEntitlements = useMemo(
    () =>
      licenseEntitlements.filter(
        (e) => !sourcePolicyEntitlements.some((p) => p.id === e.id),
      ),
    [licenseEntitlements, sourcePolicyEntitlements],
  )
  const attachedLicenseUsers = useMemo(
    () => licenseUsers.filter((user) => user.id !== sourceOwnerId),
    [licenseUsers, sourceOwnerId],
  )
  const defaultPermissions = useAccountDefaultLicensePermissions()

  const createLicense = useCreateLicense()
  const changeGroup = useChangeLicenseGroup()
  const changeOwner = useChangeLicenseOwner()
  const createUser = useCreateUser()
  const attachUsers = useAttachLicenseUsers()
  const createEntitlement = useCreateEntitlement()
  const attachEntitlements = useAttachLicenseEntitlements()
  const navigateToResource = useResourceNavigate()
  const mode = LicenseMode.Duplicate

  const defaultValues = useMemo(() => {
    if (!license) return undefined
    const values =
      Schemas.Licenses.getFormValuesFromLicense<Schemas.Licenses.CreateFormValues>(
        license,
        sourcePolicy,
      )
    const { permissions } = values
    const matchesDefaultPermissions =
      permissions != null &&
      permissions.length === defaultPermissions.length &&
      defaultPermissions.every((p) => permissions.includes(p))

    return {
      ...values,
      name: values.name ? `${values.name} (dup)` : "",
      key: "",
      permissions: matchesDefaultPermissions ? null : permissions,
      entitlements: {
        attach: attachedLicenseEntitlements.map((e) => e.id),
        create: [],
      },
      users: {
        attach: attachedLicenseUsers.map((user) => user.id),
        create: [],
      },
    }
  }, [
    license,
    attachedLicenseEntitlements,
    attachedLicenseUsers,
    sourcePolicy,
    defaultPermissions,
  ])

  const form = useForm<
    Schemas.Licenses.CreateFormValues,
    unknown,
    Schemas.Licenses.CreateValues
  >({
    resolver: zodResolver(Schemas.Licenses.CreateSchema),
    mode: "onChange",
    values: defaultValues,
  })

  const selectedPolicyId = useWatch({ control: form.control, name: "policyId" })
  const { data: policy } = useGetPolicy(selectedPolicyId ?? "")
  const { data: selectedPolicyEntitlements = [] } = useListPolicyEntitlements(
    selectedPolicyId ?? "",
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

      const created = await createLicense.mutateAsync({
        ...values,
        entitlements: { attach: [], create: [] },
        users: { attach: [], create: [] },
      })

      const { ownerId, groupId } = values
      const attachEntitlementIds = entitlementIds.filter(
        (id) => !selectedPolicyEntitlements.some((e) => e.id === id),
      )
      const userIds = settledUserIds.filter((id) => id !== ownerId)

      await settleRelationships({
        message: "已创建许可证",
        steps: [
          ownerId && {
            failure: "未能分配所有者",
            run: () =>
              changeOwner.mutateAsync({ licenseId: created.id, ownerId }),
          },
          groupId && {
            failure: "未能分配分组",
            run: () =>
              changeGroup.mutateAsync({ licenseId: created.id, groupId }),
          },
          attachEntitlementIds.length > 0 && {
            failure: "未能关联授权项",
            run: () =>
              attachEntitlements.mutateAsync({
                licenseId: created.id,
                entitlementIds: attachEntitlementIds,
              }),
          },
          userIds.length > 0 && {
            failure: "未能关联用户",
            run: () =>
              attachUsers.mutateAsync({ licenseId: created.id, userIds }),
          },
        ],
      })

      await navigateToResource(created)
    },
    [
      form,
      selectedPolicyEntitlements,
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
      <Forms.Container.Dialog
        open={open}
        onOpenChange={onOpenChange}
        size="fullscreen"
      >
        <Forms.Layout.Sheet
          title="复制现有许可证"
          onSubmit={handleSubmit}
          errorMessage="创建许可证失败"
          isPending={
            createLicense.isPending ||
            changeGroup.isPending ||
            changeOwner.isPending ||
            createEntitlement.isPending ||
            attachEntitlements.isPending ||
            createUser.isPending ||
            attachUsers.isPending
          }
          submitLabel="创建"
          size="fullscreen"
        >
          <Forms.Section.Columns title="属性">
            <Forms.Section.Column>
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                include={[
                  "expiry",
                  "key",
                  "maxCores",
                  "maxMemory",
                  "maxDisk",
                  "maxProcesses",
                ]}
                fieldVariant="stacking"
                selectedPolicy={policy}
              />
            </Forms.Section.Column>
            <Forms.Section.Column>
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                include={[
                  "maxUsers",
                  "maxMachines",
                  "maxUses",
                  "name",
                  "protected",
                  "suspended",
                ]}
                fieldVariant="stacking"
                selectedPolicy={policy}
              />
            </Forms.Section.Column>
          </Forms.Section.Columns>

          <Separator className="my-8" />

          <Forms.Section.Columns>
            <Forms.Section.Column>
              {keygen.config.isCE ? (
                <Permissions.Upgrade />
              ) : (
                <Licenses.Form.Fields
                  schema="create"
                  mode={mode}
                  include={["permissions"]}
                  fieldVariant="stacking"
                />
              )}
            </Forms.Section.Column>
            <Forms.Section.Column>
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                include={["metadata"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Column>
          </Forms.Section.Columns>

          <Separator className="my-8" />

          <Forms.Section.Columns title="关联">
            <Forms.Section.Column>
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                fieldVariant="stacking"
                selectedPolicy={policy}
                selectedGroup={sourceGroup}
                include={["policyId", "groupId"]}
              />
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                attachedEntitlements={attachedLicenseEntitlements}
                include={["entitlements.attach", "entitlements.create"]}
              />
            </Forms.Section.Column>
            <Forms.Section.Column>
              <Licenses.Form.Fields
                schema="create"
                mode={mode}
                fieldVariant="stacking"
                selectedOwner={sourceOwner}
                attachedUsers={attachedLicenseUsers}
                include={["ownerId", "users.attach", "users.create"]}
              />
            </Forms.Section.Column>
          </Forms.Section.Columns>
        </Forms.Layout.Sheet>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
