import { FieldPath } from "react-hook-form"
import { z } from "zod"

import { CombineFormValues } from "@/types/forms"
import {
  Policy,
  isScheme,
  Scheme,
  CheckInInterval,
  AuthenticationStrategy,
  ExpirationStrategy,
  OverageStrategy,
  ExpirationBasis,
  RenewalBasis,
  RenewalStrategy,
  TransferStrategy,
  MachineUniquenessStrategy,
  MachineMatchingStrategy,
  MachineLeasingStrategy,
  ProcessLeasingStrategy,
  ComponentUniquenessStrategy,
  ComponentMatchingStrategy,
  HeartbeatBasis,
  HeartbeatCullStrategy,
  HeartbeatResurrectionStrategy,
  TimingTemplates,
  AccessTemplates,
  MeteredTemplates,
} from "@/types/policies"
import { CoercedNumberSchema } from "@/schemas/numbers"
import { MetadataPairsSchema, recordToMetadataPairs } from "@/schemas/metadata"

// NB(ezekg) zod schemas have _def.typeName at runtime but ZodTypeDef
//           doesn't type it which prevents @hookform/resolvers/zod
//           from selecting the right overload
type AnySchema<TInput, TOutput = TInput> = z.ZodType<
  TOutput,
  z.ZodTypeDef & { typeName: string },
  TInput
>

export const BaseShape = z.object({
  name: z.string().trim().min(1, "策略名称为必填项"),
  duration: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullish()
    .transform((value) => (value == null ? value : value === 0 ? null : value)),
  strict: z.boolean().default(true),
  floating: z.boolean().default(true),

  requireProductScope: z.boolean().default(false),
  requirePolicyScope: z.boolean().default(false),
  requireMachineScope: z.boolean().default(false),
  requireFingerprintScope: z.boolean().default(false),
  requireComponentsScope: z.boolean().default(false),
  requireUserScope: z.boolean().default(false),
  requireChecksumScope: z.boolean().default(false),
  requireVersionScope: z.boolean().default(false),
  requireCheckIn: z.boolean().default(false),

  checkInInterval: z.nativeEnum(CheckInInterval).nullish(),
  checkInIntervalCount: z.coerce
    .number()
    .int()
    .nullish()
    .transform((value) => (value === 0 ? null : value)),

  usePool: z.boolean().default(false),
  maxMachines: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullish()
    .transform((value) => (value == null ? value : value === 0 ? null : value)),
  maxProcesses: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullish()
    .transform((value) => (value == null ? value : value === 0 ? null : value)),
  maxUsers: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullish()
    .transform((value) => (value == null ? value : value === 0 ? null : value)),
  maxUses: CoercedNumberSchema.int().positive().nullish(),
  maxCores: CoercedNumberSchema.int().positive().nullish(),
  maxMemory: CoercedNumberSchema.int().positive().nullish(),
  maxDisk: CoercedNumberSchema.int().positive().nullish(),
  protected: z.boolean().default(true),

  requireHeartbeat: z.boolean().default(false),
  heartbeatDuration: z.coerce
    .number()
    .int()
    .nullish()
    .transform((value) => (value === 0 ? null : value)),
  heartbeatCullStrategy: z
    .nativeEnum(HeartbeatCullStrategy)
    .nullish()
    .default(HeartbeatCullStrategy.DeactivateDead),
  heartbeatResurrectionStrategy: z
    .nativeEnum(HeartbeatResurrectionStrategy)
    .nullish()
    .default(HeartbeatResurrectionStrategy.NoRevive),
  heartbeatBasis: z
    .nativeEnum(HeartbeatBasis)
    .nullish()
    .default(HeartbeatBasis.FromFirstPing),
  machineUniquenessStrategy: z
    .nativeEnum(MachineUniquenessStrategy)
    .nullish()
    .default(MachineUniquenessStrategy.UniquePerLicense),
  machineMatchingStrategy: z
    .nativeEnum(MachineMatchingStrategy)
    .nullish()
    .default(MachineMatchingStrategy.MatchAny),
  componentUniquenessStrategy: z
    .nativeEnum(ComponentUniquenessStrategy)
    .nullish()
    .default(ComponentUniquenessStrategy.UniquePerMachine),
  componentMatchingStrategy: z
    .nativeEnum(ComponentMatchingStrategy)
    .nullish()
    .default(ComponentMatchingStrategy.MatchAny),
  expirationStrategy: z
    .nativeEnum(ExpirationStrategy)
    .nullish()
    .default(ExpirationStrategy.RestrictAccess),
  expirationBasis: z
    .nativeEnum(ExpirationBasis)
    .nullish()
    .default(ExpirationBasis.FromCreation),
  renewalBasis: z
    .nativeEnum(RenewalBasis)
    .nullish()
    .default(RenewalBasis.FromExpiry),
  renewalStrategy: z
    .nativeEnum(RenewalStrategy)
    .nullish()
    .default(RenewalStrategy.ManualRenew),
  transferStrategy: z
    .nativeEnum(TransferStrategy)
    .nullish()
    .default(TransferStrategy.KeepExpiry),
  authenticationStrategy: z
    .nativeEnum(AuthenticationStrategy)
    .nullish()
    .default(AuthenticationStrategy.Mixed),
  machineLeasingStrategy: z
    .nativeEnum(MachineLeasingStrategy)
    .nullish()
    .default(MachineLeasingStrategy.PerLicense),
  processLeasingStrategy: z
    .nativeEnum(ProcessLeasingStrategy)
    .nullish()
    .default(ProcessLeasingStrategy.PerMachine),
  overageStrategy: z
    .nativeEnum(OverageStrategy)
    .nullish()
    .default(OverageStrategy.NoOverage),
  metadata: MetadataPairsSchema.optional(),

  entitlements: z
    .object({
      attach: z.array(z.string()).default([]),
      create: z
        .array(
          z.object({
            name: z.string().min(1),
            code: z.string().min(1),
            metadata: MetadataPairsSchema.optional(),
          }),
        )
        .default([]),
    })
    .default({ attach: [], create: [] }),
})

export type BaseValues = z.output<typeof BaseShape>

export const BaseRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine(
      (values: BaseValues) =>
        values.duration == null || values.expirationStrategy != null,
      {
        path: ["expirationStrategy"],
        message: "设置持续时间时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        values.duration == null || values.expirationBasis != null,
      {
        path: ["expirationBasis"],
        message: "设置持续时间时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        values.duration == null ||
        values.renewalStrategy === RenewalStrategy.NoRenew ||
        values.renewalBasis != null,
      {
        path: ["renewalBasis"],
        message: "设置持续时间时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        values.duration == null || values.renewalStrategy != null,
      {
        path: ["renewalStrategy"],
        message: "设置持续时间时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        values.duration == null || values.transferStrategy != null,
      {
        path: ["transferStrategy"],
        message: "设置持续时间时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.machineUniquenessStrategy != null,
      {
        path: ["machineUniquenessStrategy"],
        message: "设置指纹范围或最大设备数时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.machineMatchingStrategy != null,
      {
        path: ["machineMatchingStrategy"],
        message: "设置指纹范围或最大设备数时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.componentUniquenessStrategy != null,
      {
        path: ["componentUniquenessStrategy"],
        message: "设置指纹范围或最大设备数时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.componentMatchingStrategy != null,
      {
        path: ["componentMatchingStrategy"],
        message: "设置指纹范围或最大设备数时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.overageStrategy != null,
      {
        path: ["overageStrategy"],
        message: "设置指纹范围或最大设备数时需要",
      },
    )
    .refine(
      (values: BaseValues) =>
        !values.requireHeartbeat ||
        (values.heartbeatDuration != null && values.heartbeatDuration >= 60),
      {
        path: ["heartbeatDuration"],
        message: "必须至少 60 秒",
      },
    )
    .refine(
      (values: BaseValues) =>
        !values.requireHeartbeat || values.heartbeatBasis != null,
      {
        path: ["heartbeatBasis"],
        message: "Required when heartbeat is enabled",
      },
    )
    .refine(
      (values: BaseValues) =>
        !values.requireHeartbeat || values.heartbeatCullStrategy != null,
      {
        path: ["heartbeatCullStrategy"],
        message: "Required when heartbeat is enabled",
      },
    )
    .refine(
      (values: BaseValues) =>
        !values.requireHeartbeat ||
        values.heartbeatResurrectionStrategy != null,
      {
        path: ["heartbeatResurrectionStrategy"],
        message: "Required when heartbeat is enabled",
      },
    )
    .refine(
      (values: BaseValues) =>
        values.checkInInterval == null ||
        (values.checkInIntervalCount != null &&
          values.checkInIntervalCount >= 1 &&
          values.checkInIntervalCount <= 365),
      {
        path: ["checkInIntervalCount"],
        message: "必须是 1 到 365 之间的数字",
      },
    ) as AnySchema<TInput, TOutput>

export const ProductShape = z.object({
  product: z.object({
    id: z
      .string({ required_error: "Product is required" })
      .min(1, "需要产品。"),
  }),
})

export const SchemeShape = z.object({
  scheme: z.nativeEnum(Scheme).nullish().default(null),
})

export type SchemeValues = BaseValues & { scheme?: Scheme | null }

export const SchemeRules = <TInput, TOutput extends SchemeValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine(
      (values: SchemeValues) => values.scheme == null || !values.usePool,
      {
        path: ["scheme"],
        message: "不能与共用策略一起使用",
      },
    )
    .refine(
      (values: SchemeValues) => values.scheme == null || !values.usePool,
      {
        path: ["usePool"],
        message: "不能与方案一起使用",
      },
    ) as AnySchema<TInput, TOutput>

export const BaseSchema = BaseRules(BaseShape)
export const CreateSchema = SchemeRules(
  BaseRules(BaseShape.merge(ProductShape).merge(SchemeShape)),
)
export const UpdateSchema = BaseSchema

export type BaseFormValues = z.input<typeof BaseSchema>
export type CreateFormValues = z.input<typeof CreateSchema>
export type UpdateFormValues = z.input<typeof UpdateSchema>
export type AllFormValues = CombineFormValues<
  BaseFormValues,
  CreateFormValues,
  UpdateFormValues
>

export type CreateValues = z.output<typeof CreateSchema>
export type UpdateValues = Partial<z.output<typeof UpdateSchema>>
export type AllValues = CombineFormValues<
  BaseValues,
  CreateValues,
  UpdateValues
>

export type FieldNames = Exclude<
  FieldPath<AllValues>,
  "encrypted" | "entitlements" | "product.id"
>

export const TemplateSchema = z.object({
  timing: z.nativeEnum(TimingTemplates).nullable().optional(),
  access: z.array(z.nativeEnum(AccessTemplates)).default([]),
  metered: z.array(z.nativeEnum(MeteredTemplates)).default([]),
  advanced: z.boolean().default(true),
  offline: z.boolean().default(false),
})

export type TemplateFormValues = z.input<typeof TemplateSchema>
export type TemplateValues = z.output<typeof TemplateSchema>

export const TimedShape = z.object({
  duration: CoercedNumberSchema.int().positive().nullish().default(1209600),
  renewalBasis: z
    .nativeEnum(RenewalBasis)
    .nullish()
    .default(RenewalBasis.FromNowIfExpired),
  transferStrategy: z
    .nativeEnum(TransferStrategy)
    .nullish()
    .default(TransferStrategy.ResetExpiry),
})

export const TimedRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine(
      (values: BaseValues) => values.duration != null && values.duration > 0,
      {
        path: ["duration"],
        message: "对于定时策略不能为空",
      },
    )
    .refine((values: BaseValues) => values.expirationStrategy != null, {
      path: ["expirationStrategy"],
      message: "定时策略所需",
    })
    .refine((values: BaseValues) => values.expirationBasis != null, {
      path: ["expirationBasis"],
      message: "定时策略所需",
    })
    .refine(
      (values: BaseValues) =>
        values.renewalStrategy === RenewalStrategy.NoRenew ||
        values.renewalBasis != null,
      {
        path: ["renewalBasis"],
        message: "定时策略所需",
      },
    )
    .refine((values: BaseValues) => values.renewalStrategy != null, {
      path: ["renewalStrategy"],
      message: "定时策略所需",
    })
    .refine((values: BaseValues) => values.transferStrategy != null, {
      path: ["transferStrategy"],
      message: "定时策略所需",
    }) as AnySchema<TInput, TOutput>

export const PerpetualShape = z.object({
  duration: z.null().default(null),
})

export const PerpetualRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema.refine((values: BaseValues) => values.duration == null, {
    path: ["duration"],
    message: "对于永久策略必须为空",
  }) as AnySchema<TInput, TOutput>

export const PerpetualFallbackShape = z.object({
  expirationStrategy: z
    .nativeEnum(ExpirationStrategy)
    .nullish()
    .default(ExpirationStrategy.MaintainAccess),
})

export const NodeLockedShape = z.object({
  requireFingerprintScope: z.boolean().default(true),
  floating: z.boolean().default(true),
  maxMachines: CoercedNumberSchema.int().min(1).optional().default(1),
})

export const NodeLockedRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine(
      (values: BaseValues) =>
        values.maxMachines == null ||
        values.floating ||
        values.maxMachines === 1,
      {
        path: ["maxMachines"],
        message: "非浮动必须为 1 或无限制",
      },
    )
    .refine(
      (values: BaseValues) =>
        !values.floating ||
        values.maxMachines == null ||
        values.maxMachines > 0,
      {
        path: ["maxMachines"],
        message: "浮动时必须大于0",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.machineUniquenessStrategy != null,
      {
        path: ["machineUniquenessStrategy"],
        message: "节点锁定策略所需",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.machineMatchingStrategy != null,
      {
        path: ["machineMatchingStrategy"],
        message: "节点锁定策略所需",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.componentUniquenessStrategy != null,
      {
        path: ["componentUniquenessStrategy"],
        message: "节点锁定策略所需",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.componentMatchingStrategy != null,
      {
        path: ["componentMatchingStrategy"],
        message: "节点锁定策略所需",
      },
    )
    .refine(
      (values: BaseValues) =>
        !(
          values.requireFingerprintScope ||
          (values.maxMachines != null && values.maxMachines > 0)
        ) || values.overageStrategy != null,
      {
        path: ["overageStrategy"],
        message: "节点锁定策略所需",
      },
    ) as AnySchema<TInput, TOutput>

export const UserLockedShape = z.object({
  requireUserScope: z.boolean().default(true),
})

export const ProcessBasedShape = z.object({
  machineLeasingStrategy: z
    .nativeEnum(MachineLeasingStrategy)
    .nullish()
    .default(MachineLeasingStrategy.PerLicense),
  processLeasingStrategy: z
    .nativeEnum(ProcessLeasingStrategy)
    .nullish()
    .default(ProcessLeasingStrategy.PerMachine),
})

export const ProcessBasedRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine((values: BaseValues) => values.machineLeasingStrategy != null, {
      path: ["machineLeasingStrategy"],
      message: "基于流程的策略所需",
    })
    .refine((values: BaseValues) => values.processLeasingStrategy != null, {
      path: ["processLeasingStrategy"],
      message: "基于流程的策略所需",
    }) as AnySchema<TInput, TOutput>

export const LeaseBasedShape = z.object({
  requireHeartbeat: z.boolean().default(true),
  heartbeatDuration: z.coerce
    .number()
    .int()
    .nullish()
    .transform((value) => (value === 0 ? null : value))
    .default(600),
  heartbeatBasis: z
    .nativeEnum(HeartbeatBasis)
    .nullish()
    .default(HeartbeatBasis.FromCreation),
  heartbeatCullStrategy: z
    .nativeEnum(HeartbeatCullStrategy)
    .nullish()
    .default(HeartbeatCullStrategy.DeactivateDead),
  heartbeatResurrectionStrategy: z
    .nativeEnum(HeartbeatResurrectionStrategy)
    .nullish()
    .default(HeartbeatResurrectionStrategy.NoRevive),
})

export const LeaseBasedRules = <TInput, TOutput extends BaseValues>(
  schema: AnySchema<TInput, TOutput>,
): AnySchema<TInput, TOutput> =>
  schema
    .refine((values: BaseValues) => values.requireHeartbeat === true, {
      path: ["requireHeartbeat"],
      message: "基于租赁的策略需要",
    })
    .refine(
      (values: BaseValues) =>
        values.heartbeatDuration != null && values.heartbeatDuration >= 60,
      {
        path: ["heartbeatDuration"],
        message: "必须至少 60 秒",
      },
    )
    .refine((values: BaseValues) => values.heartbeatBasis != null, {
      path: ["heartbeatBasis"],
      message: "基于租赁的策略需要",
    })
    .refine((values: BaseValues) => values.heartbeatCullStrategy != null, {
      path: ["heartbeatCullStrategy"],
      message: "基于租赁的策略需要",
    })
    .refine(
      (values: BaseValues) => values.heartbeatResurrectionStrategy != null,
      {
        path: ["heartbeatResurrectionStrategy"],
        message: "基于租赁的策略需要",
      },
    ) as AnySchema<TInput, TOutput>

export const OfflineShape = z.object({
  authenticationStrategy: z
    .nativeEnum(AuthenticationStrategy)
    .nullish()
    .default(AuthenticationStrategy.License),
})

export type PolicyTemplateSelection = {
  timing: TimingTemplates | null
  access: AccessTemplates[]
  metered: MeteredTemplates[]
  advanced?: boolean
  offline?: boolean
}

export function composeSchema<
  TInput extends BaseFormValues = BaseFormValues,
  TOutput extends BaseValues = BaseValues,
>(
  selection: {
    timing?: TimingTemplates | null
    access?: AccessTemplates[]
    metered?: MeteredTemplates[]
    offline?: boolean
  },
  options?: { product?: boolean },
): AnySchema<TInput, TOutput> {
  const access = selection.access ?? []
  const metered = selection.metered ?? []
  const requiresNodeLocked =
    access.includes(AccessTemplates.NodeLocked) ||
    metered.includes(MeteredTemplates.ProcessBased) ||
    metered.includes(MeteredTemplates.LeaseBased)

  let shape: z.ZodObject<z.ZodRawShape> = BaseShape

  if (options?.product) {
    shape = shape.merge(ProductShape)
  }

  if (selection.timing === TimingTemplates.Timed) {
    shape = shape.merge(TimedShape)
  } else if (selection.timing === TimingTemplates.Perpetual) {
    shape = shape.merge(PerpetualShape)
  } else if (selection.timing === TimingTemplates.PerpetualFallback) {
    shape = shape.merge(TimedShape).merge(PerpetualFallbackShape)
  }
  if (requiresNodeLocked) shape = shape.merge(NodeLockedShape)
  if (access.includes(AccessTemplates.UserLocked))
    shape = shape.merge(UserLockedShape)
  if (metered.includes(MeteredTemplates.ProcessBased))
    shape = shape.merge(ProcessBasedShape)
  if (metered.includes(MeteredTemplates.LeaseBased))
    shape = shape.merge(LeaseBasedShape)
  if (selection.offline) shape = shape.merge(OfflineShape).merge(SchemeShape)

  let schema = shape as unknown as AnySchema<BaseFormValues, BaseValues>
  if (selection.timing === TimingTemplates.Timed) {
    schema = TimedRules(schema)
  }
  if (selection.timing === TimingTemplates.Perpetual) {
    schema = PerpetualRules(schema)
  }
  if (selection.timing === TimingTemplates.PerpetualFallback) {
    schema = TimedRules(schema)
  }
  if (requiresNodeLocked) {
    schema = NodeLockedRules(schema)
  }
  if (metered.includes(MeteredTemplates.ProcessBased)) {
    schema = ProcessBasedRules(schema)
  }
  if (metered.includes(MeteredTemplates.LeaseBased)) {
    schema = LeaseBasedRules(schema)
  }
  if (selection.offline) {
    schema = SchemeRules(schema)
  }

  return schema as AnySchema<TInput, TOutput>
}

export function getCreateSchemaDefaults<T extends CreateFormValues>(
  schema: z.ZodType<unknown, z.ZodTypeDef, T>,
): T {
  // Parse schema with temporary values since schema requires `name` and `product.id`
  const parsed = schema.parse({
    name: "temp",
    product: { id: "temp" },
  }) as T

  // Empty strings so form initializes with empty fields
  parsed.name = ""
  parsed.product.id = ""
  // Reset metadata to the form-input shape i.e. MetadataPair[]
  parsed.metadata = []

  return parsed
}

export function getFormValuesFromPolicy<
  T extends BaseFormValues = BaseFormValues,
>(policy: Policy, options?: { product?: boolean }): T {
  const base: BaseFormValues = {
    name: policy.attributes.name,
    metadata: recordToMetadataPairs(policy.attributes.metadata),

    duration: policy.attributes.duration,
    expirationStrategy: policy.attributes.expirationStrategy,
    expirationBasis: policy.attributes.expirationBasis,
    renewalBasis: policy.attributes.renewalBasis,
    renewalStrategy: policy.attributes.renewalStrategy,
    transferStrategy: policy.attributes.transferStrategy,

    strict: policy.attributes.strict,
    floating: policy.attributes.floating,
    protected: policy.attributes.protected,
    usePool: policy.attributes.usePool,

    requireCheckIn: policy.attributes.requireCheckIn,
    checkInInterval: policy.attributes.checkInInterval,
    checkInIntervalCount: policy.attributes.checkInIntervalCount,

    maxMachines: policy.attributes.maxMachines,
    maxProcesses: policy.attributes.maxProcesses,
    maxUsers: policy.attributes.maxUsers,
    maxUses: policy.attributes.maxUses,
    maxCores: policy.attributes.maxCores,
    maxMemory: policy.attributes.maxMemory,
    maxDisk: policy.attributes.maxDisk,

    requireProductScope: policy.attributes.requireProductScope,
    requirePolicyScope: policy.attributes.requirePolicyScope,
    requireMachineScope: policy.attributes.requireMachineScope,
    requireFingerprintScope: policy.attributes.requireFingerprintScope,
    requireComponentsScope: policy.attributes.requireComponentsScope,
    requireUserScope: policy.attributes.requireUserScope,
    requireChecksumScope: policy.attributes.requireChecksumScope,
    requireVersionScope: policy.attributes.requireVersionScope,

    requireHeartbeat: policy.attributes.requireHeartbeat,
    heartbeatDuration: policy.attributes.heartbeatDuration,
    heartbeatBasis: policy.attributes.heartbeatBasis,
    heartbeatCullStrategy: policy.attributes.heartbeatCullStrategy,
    heartbeatResurrectionStrategy:
      policy.attributes.heartbeatResurrectionStrategy,

    machineUniquenessStrategy: policy.attributes.machineUniquenessStrategy,
    machineMatchingStrategy: policy.attributes.machineMatchingStrategy,
    componentUniquenessStrategy: policy.attributes.componentUniquenessStrategy,
    componentMatchingStrategy: policy.attributes.componentMatchingStrategy,

    authenticationStrategy: policy.attributes.authenticationStrategy,
    machineLeasingStrategy: policy.attributes.machineLeasingStrategy,
    processLeasingStrategy: policy.attributes.processLeasingStrategy,
    overageStrategy: policy.attributes.overageStrategy,

    entitlements: {
      attach: (policy.relationships?.entitlements?.data ?? []).map((e) => e.id),
      create: [],
    },
  }

  if (options?.product) {
    return {
      ...base,
      product: { id: policy.relationships.product?.data?.id ?? "" },
      scheme: isScheme(policy.attributes.scheme)
        ? policy.attributes.scheme
        : null,
    } as unknown as T
  }

  return base as T
}
