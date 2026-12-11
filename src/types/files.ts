export enum Encoding {
  Base64 = "base64",
  Aes256Gcm = "aes-256-gcm",
}

export enum SigningAlgorithm {
  Ed25519 = "ed25519",
  EcdsaP256 = "ecdsa-p256",
  EcdsaP384 = "ecdsa-p384",
  MlDsa87 = "ml-dsa-87",
  RsaPssSha256 = "rsa-pss-sha256",
  RsaSha256 = "rsa-sha256",
}

export const DEFAULT_SIGNING_ALGORITHM = SigningAlgorithm.Ed25519

export const SigningAlgorithmLabels: Readonly<
  Record<SigningAlgorithm, string>
> = {
  [SigningAlgorithm.Ed25519]: "Ed25519",
  [SigningAlgorithm.EcdsaP256]: "ECDSA P-256",
  [SigningAlgorithm.EcdsaP384]: "ECDSA P-384",
  [SigningAlgorithm.MlDsa87]: "ML-DSA-87",
  [SigningAlgorithm.RsaPssSha256]: "RSA PKCS1-PSS",
  [SigningAlgorithm.RsaSha256]: "RSA PKCS1",
} as const

export enum TtlMode {
  Default = "default",
  Expiry = "expiry",
  None = "none",
  Custom = "custom",
}

export const TtlModeLabels: Readonly<Record<TtlMode, string>> = {
  [TtlMode.Default]: "默认",
  [TtlMode.Expiry]: "将 TTL 与到期时间匹配",
  [TtlMode.None]: "无TTL",
  [TtlMode.Custom]: "自定义时长",
} as const
