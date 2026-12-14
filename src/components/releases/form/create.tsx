import { useCallback } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  Binary,
  Package,
  TestTube,
  PackageOpen,
  FlaskConical,
} from "lucide-react"

import * as Schemas from "@/schemas"
import { ReleaseChannel } from "@/types/releases"

import {
  useCreateRelease,
  useAttachReleaseConstraints,
  useChangeReleasePackage,
} from "@/queries/releases"
import { useResourceNavigate } from "@/hooks/use-resource-navigate"

import { settleRelationships } from "@/lib/relationships"

import * as Forms from "@/components/forms"
import * as Releases from "@/components/releases"
import DocumentationLink from "@/components/documentation-link"
import { BadgeGroup, BadgeGroupItem } from "@/components/badge-group"

interface CreateReleaseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateReleaseForm({
  open,
  onOpenChange,
}: CreateReleaseFormProps) {
  const form = useForm<
    Schemas.Releases.CreateFormValues,
    unknown,
    Schemas.Releases.CreateValues
  >({
    resolver: zodResolver(Schemas.Releases.CreateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      version: "",
      tag: "",
      channel: ReleaseChannel.Stable,
      description: "",
      metadata: [],
      backdated: null,
      productId: "",
      constraints: { attach: [] },
      packageId: null,
    },
  })

  const createRelease = useCreateRelease()
  const attachConstraints = useAttachReleaseConstraints()
  const changePackage = useChangeReleasePackage()
  const navigateToResource = useResourceNavigate()

  const selectedChannel = useWatch({
    control: form.control,
    name: "channel",
  })

  const handleSubmit = useCallback(
    async (values: Schemas.Releases.CreateValues) => {
      const release = await createRelease.mutateAsync(values)

      const entitlementIds = values.constraints?.attach ?? []
      const packageId = values.packageId

      await settleRelationships({
        message: "版本已创建",
        steps: [
          entitlementIds.length > 0 && {
            failure: "未能关联限制条件",
            run: () =>
              attachConstraints.mutateAsync({
                releaseId: release.id,
                entitlementIds,
              }),
          },
          packageId && {
            failure: "未能分配软件包",
            run: () =>
              changePackage.mutateAsync({ releaseId: release.id, packageId }),
          },
        ],
      })

      await navigateToResource(release)
    },
    [createRelease, attachConstraints, changePackage, navigateToResource],
  )

  return (
    <Forms.Provider form={form}>
      <Forms.Container.Dialog open={open} onOpenChange={onOpenChange}>
        <Forms.Layout.Wizard
          onBack={() => onOpenChange(false)}
          onSubmit={handleSubmit}
          isPending={
            createRelease.isPending ||
            attachConstraints.isPending ||
            changePackage.isPending
          }
          description={
            <BadgeGroup prefix="正在新建" suffix="发布版本">
              {selectedChannel === ReleaseChannel.Stable ? (
                <BadgeGroupItem>
                  <Package />
                  稳定
                </BadgeGroupItem>
              ) : selectedChannel === ReleaseChannel.Rc ? (
                <BadgeGroupItem>
                  <PackageOpen />
                  发布候选版本
                </BadgeGroupItem>
              ) : selectedChannel === ReleaseChannel.Beta ? (
                <BadgeGroupItem>
                  <FlaskConical />
                  Beta
                </BadgeGroupItem>
              ) : selectedChannel === ReleaseChannel.Alpha ? (
                <BadgeGroupItem>
                  <TestTube />
                  Alpha
                </BadgeGroupItem>
              ) : (
                <BadgeGroupItem>
                  <Binary />
                  开发者
                </BadgeGroupItem>
              )}
            </BadgeGroup>
          }
          errorMessage="创建版本失败"
          className="md:h-[52vh]!"
        >
          <Forms.Section.Step crumb="发布渠道" fields={["channel"]}>
            <Forms.Field.CardSelector title="发布渠道">
              <Releases.Form.Fields schema="create" include={["channel"]} />
            </Forms.Field.CardSelector>

            <DocumentationLink page="releases" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="发布版本属性"
            fields={["name", "productId", "version", "tag", "backdated"]}
          >
            <Forms.Field.Title>
              <Releases.Form.Fields
                schema="create"
                include={["name"]}
                titleVariant
                fieldVariant="stacking"
                autoFocus="name"
              />
            </Forms.Field.Title>

            <Forms.Section.Card title="版本属性">
              <Forms.Section.Columns>
                <Forms.Section.Column>
                  <Releases.Form.Fields
                    schema="create"
                    include={["productId"]}
                    fieldVariant="stacking"
                  />
                  <Releases.Form.Fields
                    schema="create"
                    include={["backdated"]}
                    fieldVariant="stacking"
                  />
                </Forms.Section.Column>
                <Forms.Section.Column>
                  <Releases.Form.Fields
                    schema="create"
                    include={["version", "tag"]}
                    fieldVariant="stacking"
                  />
                </Forms.Section.Column>
              </Forms.Section.Columns>
            </Forms.Section.Card>

            <DocumentationLink page="releases" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="关联资源"
            fields={["constraints.attach", "packageId"]}
          >
            <Forms.Section.Card title="关联">
              <Releases.Form.Fields
                schema="create"
                include={["constraints.attach"]}
              />

              <Releases.Form.Fields
                schema="create"
                include={["packageId"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Card>

            <DocumentationLink page="releases" />
          </Forms.Section.Step>

          <Forms.Section.Step
            crumb="其他配置"
            fields={["description", "metadata"]}
          >
            <Forms.Section.Card title="版本属性">
              <Releases.Form.Fields
                schema="create"
                include={["description"]}
                fieldVariant="stacking"
              />

              <Releases.Form.Fields
                schema="create"
                include={["metadata"]}
                fieldVariant="stacking"
              />
            </Forms.Section.Card>

            <DocumentationLink page="releases" />
          </Forms.Section.Step>
        </Forms.Layout.Wizard>
      </Forms.Container.Dialog>
    </Forms.Provider>
  )
}
