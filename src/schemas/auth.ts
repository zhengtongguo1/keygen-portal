import { z } from "zod"

import { dasherize } from "@/lib/utils"

const BACKUP_CODE_LENGTH = 16

export const LoginSchema = z.object({
  email: z.string().email("请输入有效的电子邮箱地址。"),
})
export type LoginValues = z.output<typeof LoginSchema>

export const PasswordSchema = z.object({
  password: z.string().min(8, "密码必须至少为 8 个字符。"),
  remember: z.boolean(),
})
export type PasswordValues = z.output<typeof PasswordSchema>

export const ReauthenticateSchema = PasswordSchema.pick({
  password: true,
}).extend({
  otp: z.string(),
})
export type ReauthenticateValues = z.output<typeof ReauthenticateSchema>

export const AccountSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "请输入账户标识。")
    .transform((value) => dasherize(value.split("@")[1] || value))
    .pipe(z.string().regex(/^[-A-Za-z0-9]+$/, "请输入有效的账户。")),
})
export type AccountValues = z.output<typeof AccountSchema>

export const VerifySchema = z.object({
  otp: z.string().length(6, "输入 6 位数代码。"),
})
export type VerifyValues = z.output<typeof VerifySchema>

export const BackupCodeSchema = z.object({
  otp: z
    .string()
    .refine(
      (value) =>
        value.toLowerCase().replace(/[^a-z0-9]/g, "").length ===
        BACKUP_CODE_LENGTH,
      "输入有效的备份代码。",
    ),
})
export type BackupCodeValues = z.output<typeof BackupCodeSchema>

export const EnvironmentSchema = z.object({
  environment: z.string().trim(),
})
export type EnvironmentValues = z.output<typeof EnvironmentSchema>

export const RegisterSchema = z.object({
  email: z.string().email("请输入有效的电子邮箱地址。"),
  password: z.string().min(8, "密码必须至少为 8 个字符。"),
  slug: z
    .string()
    .trim()
    .transform(dasherize)
    .pipe(
      z
        .string()
        .regex(/^[a-z0-9][-a-z0-9]+$/, "请输入有效的账户名称。")
        .or(z.literal("")),
    ),
})
export type RegisterValues = z.output<typeof RegisterSchema>

export const ForgotPasswordSchema = z.object({
  email: z.string().email("请输入有效的电子邮箱地址。"),
})
export type ForgotPasswordValues = z.output<typeof ForgotPasswordSchema>

export const ResetSchema = z
  .object({
    password: z.string().min(8, "密码必须至少为 8 个字符。"),
    confirmPassword: z.string().min(1, "请确认您的密码。"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "密码不匹配。",
    path: ["confirmPassword"],
  })
export type ResetValues = z.output<typeof ResetSchema>

export type FieldNames =
  | "email"
  | "password"
  | "newPassword"
  | "confirmPassword"
  | "remember"
  | "slug"
  | "newSlug"
  | "otp"
  | "backupCode"
  | "environment"
