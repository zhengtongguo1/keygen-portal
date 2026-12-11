import { FieldPath } from "react-hook-form"
import { z } from "zod"

import { CombineFormValues } from "@/types/forms"
import { UserRole } from "@/types/users"
import { MetadataPairsSchema } from "@/schemas/metadata"

const BaseShape = z.object({
  email: z.string().trim().email("电子邮箱地址无效"),
  password: z.string().min(8, "密码必须至少为 8 个字符").nullable().optional(),
  firstName: z.string().trim().nullable().optional(),
  lastName: z.string().trim().nullable().optional(),
  role: z.nativeEnum(UserRole).optional(),
  permissions: z.array(z.string()).nullable().optional(),
  metadata: MetadataPairsSchema.optional(),
  groupId: z.string().nullable().optional(),
})

const UpdateShape = BaseShape.partial()

type AnyShape = typeof BaseShape | typeof UpdateShape

const BaseRules = <S extends AnyShape>(schema: S): S => {
  // Custom rules can be added here in the future, e.g.
  // schema.refine(...)
  return schema
}

export const BaseSchema = BaseRules(BaseShape)
export const CreateSchema = BaseSchema
export const UpdateSchema = BaseRules(UpdateShape)

export type BaseFormValues = z.input<typeof BaseSchema>
export type CreateFormValues = z.input<typeof CreateSchema>
export type UpdateFormValues = z.input<typeof UpdateSchema>

export type BaseValues = z.output<typeof BaseSchema>
export type CreateValues = z.output<typeof CreateSchema>
export type UpdateValues = z.output<typeof UpdateSchema>

const PasswordShape = z
  .object({
    oldPassword: z.string().min(1, "需要当前密码"),
    newPassword: z.string().min(8, "新密码必须至少 8 个字符"),
    confirmPassword: z.string().min(1, "请确认您的新密码"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "密码不匹配",
    path: ["confirmPassword"],
  })

const PasswordRules = <S extends typeof PasswordShape>(schema: S): S => {
  return schema
}

export const PasswordSchema = PasswordRules(PasswordShape)

const InviteShape = z.object({
  email: z.string().trim().email("电子邮箱地址无效"),
  firstName: z.string().trim().nullable().optional(),
  lastName: z.string().trim().nullable().optional(),
  role: z.nativeEnum(UserRole),
  permissions: z.array(z.string()).nullable().optional(),
})

const InviteRules = <S extends typeof InviteShape>(schema: S): S => {
  return schema
}

export const InviteSchema = InviteRules(InviteShape)

const InvitesShape = z.object({
  invites: z.array(InviteShape).min(1, "至少需要一名团队成员"),
})

const InvitesRules = <S extends typeof InvitesShape>(schema: S): S => {
  return schema
}

export const InvitesSchema = InvitesRules(InvitesShape)

export type PasswordValues = z.output<typeof PasswordSchema>
export type InviteValues = z.output<typeof InviteSchema>
export type InvitesFormValues = z.input<typeof InvitesSchema>
export type InvitesValues = z.output<typeof InvitesSchema>
export type AllValues = CombineFormValues<
  BaseValues,
  CreateValues,
  UpdateValues
> &
  PasswordValues

export type FieldNames =
  | FieldPath<AllValues>
  | "internalRole"
  | "internalPermissions"
  | "invites"

export const SchemaMap = {
  base: BaseSchema,
  create: CreateSchema,
  edit: UpdateSchema,
  profile: UpdateSchema,
  password: PasswordSchema,
  invite: InviteSchema,
  invites: InvitesSchema,
} as const

export type SchemaNames = keyof typeof SchemaMap
