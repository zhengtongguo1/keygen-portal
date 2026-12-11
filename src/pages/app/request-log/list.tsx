import { useCallback } from "react"

import { ScrollArea } from "@/components/ui/scroll-area"

import { cursorFromLink, useCursorSearch } from "@/hooks/use-cursors"
import { useEdition } from "@/hooks/use-edition"
import { useFilterSearch } from "@/hooks/use-filter-search"
import { useRequestLogTableColumns } from "@/hooks/use-request-log-table-columns"

import { type RequestLog } from "@/types/request-logs"

import {
  useListRequestLogs,
  type RequestLogFilters,
} from "@/queries/request-logs"

import * as keygen from "@/keygen"
import * as RequestLogs from "@/components/request-logs"
import DataTable from "@/components/data-table"
import PageFooter from "@/components/page-footer"
import PageHeader from "@/components/page-header"
import Pagination from "@/components/pagination"

export default function RequestLogList() {
  const pagination = useCursorSearch()
  const { page, pageSize, cursor, goToPage } = pagination
  const { isEE } = useEdition()

  const [filters, setFilters] = useFilterSearch<RequestLogFilters>()

  const columns = useRequestLogTableColumns()

  const {
    data: requestLogs,
    links,
    isLoading,
    isFetching,
  } = useListRequestLogs(
    {
      cursor,
      pageSize,
      filters,
    },
    { enabled: isEE },
  )

  const nextCursor = cursorFromLink(links?.next)
  const loading = isLoading || isFetching

  const handlePageChange = useCallback(
    (nextPage: number) => {
      goToPage(nextPage, nextCursor)
    },
    [goToPage, nextCursor],
  )

  const requestLogList = (
    <ScrollArea className="h-full overflow-auto">
      <DataTable<RequestLog>
        data={requestLogs}
        pagination={pagination}
        columns={columns}
        isLoading={loading}
        getRowLink={(requestLog) => ({
          to: "/$accountId/app/request-logs/$id",
          params: { accountId: keygen.config.id, id: requestLog.id },
        })}
      />
    </ScrollArea>
  )

  if (!isEE) {
    return (
      <section>
        <PageHeader title="请求日志" />
        <p className="px-4 py-6 text-sm text-content-muted md:px-6">
          当前版本不提供请求日志。
        </p>
      </section>
    )
  }

  const content = (
    <>
      <div className="min-w-0 overflow-hidden border-b border-accent px-2 pt-2 pb-2.5 md:px-4">
        <RequestLogs.FilterBar filters={filters} onChange={setFilters} />
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">{requestLogList}</div>

      <PageFooter>
        <Pagination
          page={page}
          hasNext={!!nextCursor}
          onPageChange={handlePageChange}
          isLoading={loading}
        />
      </PageFooter>
    </>
  )

  return (
    <section className="flex h-screen flex-col">
      <PageHeader title="请求日志" />

      {content}
    </section>
  )
}
