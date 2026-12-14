import { Fragment, useCallback, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent } from "@/components/ui/tabs"

import {
  useGetAccount,
  useListPublicKeys,
  useCreatePublicKey,
} from "@/queries/accounts"

import {
  PublicKeyAlgorithm,
  PublicKeyLabels,
  PublicKeyDescriptions,
  OptInPublicKeyAlgorithms,
  AccountAttributeDescriptions,
} from "@/types/accounts"
import { SigningAlgorithmLabels } from "@/types/files"

import { toast } from "@/lib/toast"

import * as Motion from "@/components/motion"
import * as Account from "@/components/account"
import * as Attribute from "@/components/attribute"
import * as Tokens from "@/components/tokens"
import Can from "@/components/can"
import PageHeader from "@/components/page-header"
import TabsSwitch from "@/components/tabs-switch"
import TooltipBadge from "@/components/tooltip-badge"
import ClipboardValue from "@/components/clipboard-value"

export default function DevelopersPage() {
  const { data: account, isLoading: accountLoading } = useGetAccount()

  const [editingSettings, setEditingSettings] = useState(false)

  return (
    <section className="flex h-screen flex-col">
      <PageHeader title="开发者" />

      <ScrollArea className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col px-4 py-4 md:px-10 md:py-8">
          <div className="grid w-full max-w-5xl grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-[1fr_2fr]">
            <div className="flex flex-col space-y-2">
              <h2 className="font-owners-wide text-lg text-content-loud">
                内部访问令牌
              </h2>
              <p className="font-owners-text text-sm text-content-muted">
                用于验证您自己与 Keygen API 集成的令牌。
              </p>
            </div>
            <Tokens.View.Internal />

            <div className="flex flex-col space-y-2">
              <h2 className="font-owners-wide text-lg text-content-loud">
                开发者设置
              </h2>
              <p className="font-owners-text text-sm text-content-muted">
                配置API版本、签名算法和账户保护。
              </p>
            </div>
            <div className="overflow-hidden rounded border border-accent bg-background shadow-sm dark:border-none dark:bg-background-1">
              {accountLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-3/4" />
                </div>
              ) : account ? (
                <Motion.Resize layoutKey={editingSettings ? "edit" : "view"}>
                  {editingSettings ? (
                    <Account.Form.Developer
                      title="编辑开发者设置"
                      onClose={() => setEditingSettings(false)}
                    />
                  ) : (
                    <div className="flex flex-col">
                      <Can permission="account.update">
                        <div className="flex items-center justify-end border-b border-accent bg-background-1 p-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingSettings(true)}
                            className="border-none bg-background-4 dark:bg-background-2"
                          >
                            编辑设置
                          </Button>
                        </div>
                      </Can>
                      <div className="flex flex-col gap-4 p-4">
                        <Attribute.Field
                          label="API版本"
                          variant="none"
                          value={
                            <Attribute.Value
                              type="raw"
                              value={account.attributes.apiVersion}
                              tooltip={AccountAttributeDescriptions.apiVersion}
                            />
                          }
                        />
                        <Attribute.Field
                          label="签名算法"
                          variant="none"
                          value={
                            <Attribute.Value
                              type="raw"
                              value={
                                SigningAlgorithmLabels[
                                  account.attributes.signatureAlgorithm
                                ] ?? account.attributes.signatureAlgorithm
                              }
                              tooltip={
                                AccountAttributeDescriptions.signatureAlgorithm
                              }
                            />
                          }
                        />
                        <Attribute.Field
                          label="受保护"
                          variant="none"
                          value={
                            <Attribute.Value
                              type="boolean"
                              value={account.attributes.protected}
                              tooltip={AccountAttributeDescriptions.protected}
                            />
                          }
                        />
                      </div>
                    </div>
                  )}
                </Motion.Resize>
              ) : (
                <span className="text-sm text-content-subdued">
                  无法访问开发者设置。这可能是由于权限不足或您的账户存在问题。请联系您的管理员寻求帮助。
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <h2 className="font-owners-wide text-lg text-content-loud">
                公钥
              </h2>
              <div className="flex flex-col space-y-2 text-sm text-content-muted">
                <p>
                  您可以使用公钥来验证某些许可证文件、许可证密钥、Webhook 和 API
                  响应签名。请注意，格式必须准确，包括换行符等，尤其是对于 PEM
                  编码的密钥。
                </p>
                <p>
                  较新算法（例如后量子
                  ML-DSA-87）的密钥对是可选的，并且必须在使用算法之前生成。
                </p>
                <p>使用复制到剪贴板按钮可确保正确复制整个公钥。</p>
              </div>
            </div>
            <div className="overflow-hidden rounded border border-accent bg-background shadow-sm dark:border-none dark:bg-background-1">
              <div className="p-4">
                <PublicKeys />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </section>
  )
}

// display order, with opt-in keys last
const PUBLIC_KEY_ALGORITHMS: readonly PublicKeyAlgorithm[] = [
  PublicKeyAlgorithm.Ed25519,
  PublicKeyAlgorithm.EcdsaP256,
  PublicKeyAlgorithm.Rsa2048,
  PublicKeyAlgorithm.EcdsaP384,
  PublicKeyAlgorithm.MlDsa87,
]

function PublicKeys() {
  const { data: publicKeys, isLoading } = useListPublicKeys()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (!publicKeys) {
    return (
      <span className="text-sm text-content-subdued">
        无法访问公钥。这可能是由于权限不足或您的账户存在问题。请联系您的管理员寻求帮助。
      </span>
    )
  }

  const keys = new Map(
    publicKeys.map((publicKey) => [
      publicKey.attributes.algorithm,
      publicKey.attributes.key,
    ]),
  )

  // legacy keys always exist, but opt-in keys must be generated on request
  const algorithms = PUBLIC_KEY_ALGORITHMS.filter(
    (algorithm) =>
      keys.has(algorithm) || OptInPublicKeyAlgorithms.includes(algorithm),
  )

  return (
    <div className="space-y-6">
      {algorithms.map((algorithm, index) => {
        const key = keys.get(algorithm)

        return (
          <Fragment key={algorithm}>
            {index > 0 && <Separator />}
            {key ? (
              <PublicKeyField algorithm={algorithm} base64Value={key} />
            ) : (
              <GeneratePublicKeyField algorithm={algorithm} />
            )}
          </Fragment>
        )
      })}
    </div>
  )
}

function PublicKeyField({
  algorithm,
  base64Value,
}: {
  algorithm: PublicKeyAlgorithm
  base64Value: string
}) {
  // ed25519 keys are hex encoded, while all other keys are PEM encoded
  const isHex = algorithm === PublicKeyAlgorithm.Ed25519
  const decoded = useMemo(() => atob(base64Value), [base64Value])

  return (
    <div className="space-y-2">
      <TooltipBadge
        value={PublicKeyLabels[algorithm]}
        tooltip={PublicKeyDescriptions[algorithm]}
        variant="outline"
        className="border-none p-0 text-content-loud"
      />
      <Tabs defaultValue={isHex ? "decoded" : "base64"}>
        <TabsSwitch
          options={
            isHex
              ? [
                  { value: "decoded", label: "十六进制" },
                  { value: "base64", label: "Base64 DER" },
                ]
              : [
                  { value: "base64", label: "Base64 编码的 PEM" },
                  { value: "decoded", label: "PEM" },
                ]
          }
          borderless
        />
        <TabsContent value="decoded">
          <ClipboardValue value={decoded} />
        </TabsContent>
        <TabsContent value="base64">
          <ClipboardValue value={base64Value} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function GeneratePublicKeyField({
  algorithm,
}: {
  algorithm: PublicKeyAlgorithm
}) {
  const createPublicKey = useCreatePublicKey()

  const handleGenerate = useCallback(() => {
    createPublicKey.mutate(algorithm, {
      onSuccess: () => {
        toast({ message: "生成密钥对", variant: "success" })
      },
      onError: () => {
        toast({ message: "生成密钥对失败", variant: "error" })
      },
    })
  }, [algorithm, createPublicKey])

  return (
    <div className="space-y-2">
      <TooltipBadge
        value={PublicKeyLabels[algorithm]}
        tooltip={PublicKeyDescriptions[algorithm]}
        variant="outline"
        className="border-none p-0 text-content-loud"
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-content-subdued">
          尚未为此算法生成密钥对。密钥对一旦生成就无法替换或删除。
        </p>
        <Can permission="account.update">
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={createPublicKey.isPending}
            className="border-none bg-background-4 dark:bg-background-2"
          >
            {createPublicKey.isPending ? "Generating..." : "生成密钥对"}
          </Button>
        </Can>
      </div>
    </div>
  )
}
