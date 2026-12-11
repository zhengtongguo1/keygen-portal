import {
  SearchQuery,
  SearchOption,
  SearchOperator,
  SearchableResource,
} from "@/types/search"
import {
  License,
  Group,
  User,
  Machine,
  Entitlement,
  Product,
  Policy,
  Package,
  Release,
  Platform,
  Arch,
} from "@/types"

import { getUserLabel } from "@/lib/users"
import { getGroupLabel } from "@/lib/groups"
import { getLicenseLabel } from "@/lib/licenses"
import { getMachineLabel } from "@/lib/machines"
import { getPackageLabel } from "@/lib/packages"
import { getReleaseLabel } from "@/lib/releases"
import { truncateId } from "@/lib/truncate"

import * as keygen from "@/keygen"

import { Badge } from "@/components/ui/badge"
import GoToButton from "@/components/go-to-button"

type NamedSearchOption = SearchOption & { attributes: { name: string } }

const getNamedLabel = (option: NamedSearchOption): string => {
  return option.attributes.name || truncateId(option.id)
}

export const getDefaultLabel = (option: SearchOption): string => {
  return option.id
}

export function labelFor(item: { type: string } & SearchOption): string {
  const config = resourceConfigs[item.type as SearchableResource]
  const getLabel = config?.getLabel ?? getDefaultLabel
  return getLabel(item)
}

export const MIN_SEARCH_LENGTH = 3

function hasMinimumSearchValue(value: SearchQuery[string]): boolean {
  if (typeof value === "string") {
    return value.length >= MIN_SEARCH_LENGTH
  }

  return Object.values(value).some(
    (nested) => nested.length >= MIN_SEARCH_LENGTH,
  )
}

export function hasMinimumSearchQuery(query: SearchQuery): boolean {
  return Object.values(query).some(hasMinimumSearchValue)
}

export interface ResourceConfig<T extends SearchOption = SearchOption> {
  getLabel?(this: void, option: T): string
  renderOption?(this: void, option: T): React.ReactNode
  placeholder: string
  searchPlaceholder: string
  emptyMessage: React.ReactElement
  searchQuery: (term: string) => {
    query: Record<string, string>
    op?: SearchOperator
  }
}

export const licensesConfig: ResourceConfig<License> = {
  getLabel: getLicenseLabel,
  placeholder: "选择许可证...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      未找到许可证。
      <GoToButton
        path="/$accountId/app/licenses"
        params={{ accountId: keygen.config.id }}
        label="查看许可证"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const groupsConfig: ResourceConfig<Group> = {
  getLabel: getGroupLabel,
  placeholder: "选择一个组...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到任何组。
      <GoToButton
        path="/$accountId/app/groups"
        params={{ accountId: keygen.config.id }}
        label="查看群组"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const usersConfig: ResourceConfig<User> = {
  getLabel: getUserLabel,
  placeholder: "选择所有者...",
  searchPlaceholder: "Search by ID, email, or name...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到用户。
      <GoToButton
        path="/$accountId/app/users"
        params={{ accountId: keygen.config.id }}
        label="查看用户"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: {
      id: term,
      email: term,
      firstName: term,
      lastName: term,
      fullName: term,
    },
    op: "OR",
  }),
}

export const machinesConfig: ResourceConfig<Machine> = {
  getLabel: getMachineLabel,
  placeholder: "选择设备...",
  searchPlaceholder: "Search by ID, name, or fingerprint...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到设备。
      <GoToButton
        path="/$accountId/app/machines"
        params={{ accountId: keygen.config.id }}
        label="查看设备"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term, fingerprint: term },
    op: "OR",
  }),
}

export const entitlementsConfig: ResourceConfig<Entitlement> = {
  getLabel: getNamedLabel,
  placeholder: "选择一项权利...",
  searchPlaceholder: "Search by ID, name, or code...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      未找到任何权利。
      <GoToButton
        path="/$accountId/app/entitlements"
        params={{ accountId: keygen.config.id }}
        label="查看权利"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term, code: term },
    op: "OR",
  }),
}

export const productsConfig: ResourceConfig<Product> = {
  getLabel: getNamedLabel,
  placeholder: "选择产品...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到产品。
      <GoToButton
        path="/$accountId/app/products"
        params={{ accountId: keygen.config.id }}
        label="查看产品"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const policiesConfig: ResourceConfig<Policy> = {
  getLabel: getNamedLabel,
  placeholder: "选择策略...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到策略。
      <GoToButton
        path="/$accountId/app/policies"
        params={{ accountId: keygen.config.id }}
        label="查看策略"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const packagesConfig: ResourceConfig<Package> = {
  getLabel: getPackageLabel,
  placeholder: "选择一个包...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      没有找到包裹。
      <GoToButton
        path="/$accountId/app/packages"
        params={{ accountId: keygen.config.id }}
        label="查看套餐"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const releasesConfig: ResourceConfig<Release> = {
  getLabel: getReleaseLabel,
  renderOption: (release) => {
    const { version } = release.attributes
    return (
      <span className="inline-flex items-center gap-2">
        <span>{getReleaseLabel(release)}</span>
        <Badge variant="secondary" className="text-xs">
          {version}
        </Badge>
      </span>
    )
  },
  placeholder: "选择一个版本...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: (
    <span className="flex items-center gap-2">
      未找到任何版本。
      <GoToButton
        path="/$accountId/app/releases"
        params={{ accountId: keygen.config.id }}
        label="查看版本"
      />
    </span>
  ),
  searchQuery: (term) => ({
    query: { id: term, name: term, version: term },
    op: "OR",
  }),
}

export const platformsConfig: ResourceConfig<Platform> = {
  getLabel: getNamedLabel,
  placeholder: "选择平台...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: <span>没有找到平台。</span>,
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const archesConfig: ResourceConfig<Arch> = {
  getLabel: getNamedLabel,
  placeholder: "选择拱门...",
  searchPlaceholder: "按 ID 或姓名搜索...",
  emptyMessage: <span>没有发现拱门。</span>,
  searchQuery: (term) => ({
    query: { id: term, name: term },
    op: "OR",
  }),
}

export const requestLogsConfig: ResourceConfig<Arch> = {
  getLabel: getDefaultLabel,
  placeholder: "选择一个请求...",
  searchPlaceholder: "按 ID 搜索...",
  emptyMessage: <span>未找到任何请求。</span>,
  searchQuery: (term) => ({
    query: { id: term },
    op: "OR",
  }),
}

export const resourceConfigs: Record<SearchableResource, ResourceConfig> = {
  licenses: licensesConfig,
  groups: groupsConfig,
  users: usersConfig,
  machines: machinesConfig,
  entitlements: entitlementsConfig,
  products: productsConfig,
  policies: policiesConfig,
  packages: packagesConfig,
  releases: releasesConfig,
  platforms: platformsConfig,
  arches: archesConfig,
  "request-logs": requestLogsConfig,
}
