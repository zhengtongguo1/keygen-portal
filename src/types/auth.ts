import { APIResponse } from "@/types/api"
import type { FieldNames } from "@/schemas/auth"

export enum AuthErrorCode {
  PasswordRequired = "PASSWORD_REQUIRED",
  PasswordInvalid = "PASSWORD_INVALID",
  EmailInvalid = "EMAIL_INVALID",
  OtpRequired = "OTP_REQUIRED",
  OtpInvalid = "OTP_INVALID",
  SsoRequired = "SSO_REQUIRED",
  SsoNotSupported = "SSO_NOT_SUPPORTED",
  SsoAccountNotFound = "SSO_ACCOUNT_NOT_FOUND",
  SsoUserNotAllowed = "SSO_USER_NOT_ALLOWED",
  SsoStateMissing = "SSO_STATE_MISSING",
  SsoStateInvalid = "SSO_STATE_INVALID",
  SsoEnvironmentNotFound = "SSO_ENVIRONMENT_NOT_FOUND",
  SsoUserNotFound = "SSO_USER_NOT_FOUND",
  SsoUserInvalid = "SSO_USER_INVALID",
  SsoSessionInvalid = "SSO_SESSION_INVALID",
  EnvironmentInvalid = "ENVIRONMENT_INVALID",
  EnvironmentNotSupported = "ENVIRONMENT_NOT_SUPPORTED",
}

export enum OtpMethod {
  Totp = "totp",
  BackupCode = "backup-code",
}

export const OtpMethodToggleLabels: Readonly<Record<OtpMethod, string>> = {
  [OtpMethod.Totp]: "需要使用备份代码吗？",
  [OtpMethod.BackupCode]: "请改用您的身份验证器应用程序",
}

export const OtpMethodInvalidMessages: Readonly<Record<OtpMethod, string>> = {
  [OtpMethod.Totp]: "您输入的代码不正确。请再试一次。",
  [OtpMethod.BackupCode]: "您输入的备份代码不正确或已被使用。",
}

export interface AuthAttributes {
  token: string
  kind: string
  name: string | null
  permissions: string[]
  expiry: string | null
  created: string
  updated: string
}

export interface AuthRelationships {
  account: {
    links: {
      related: string
    }
    data: {
      id: string
      type: "accounts"
    }
  }
  bearer: {
    links: {
      related: string
    }
    data: {
      id: string
      type: "users"
    }
  }
  environment: {
    links: {
      related: string | null
    }
    data: {
      id: string
      type: "environments"
    } | null
  }
}

export interface AuthData {
  id: string
  type: "tokens"
  attributes: AuthAttributes
  relationships: AuthRelationships
  links: {
    self: string
  }
}

export type AuthResponse = APIResponse<AuthData>

export const AuthFormFieldDescriptions: Readonly<Record<FieldNames, string>> = {
  email: "与您的账户关联的电子邮箱地址。",
  password: "您账户的密码。",
  newPassword: "选择一个新密码。必须至少 8 个字符。",
  confirmPassword: "重新输入您的新密码进行确认。",
  slug: "这可以是您的 Keygen 账户的“slug”或其唯一 ID。",
  newSlug: "您账户的唯一标识符，用于 URL 和 API 请求。",
  remember: "在此设备上保持会话处于活动状态。",
  otp: "来自双重身份验证应用程序的 6 位代码。",
  backupCode: "您在启用双重身份验证时保存的一次性备份代码。",
  environment: "这可以是您环境的“代码”或其唯一 ID。",
} as const
