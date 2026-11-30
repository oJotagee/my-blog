import { NumberedPagination } from '@/components/numbered-pagination'
import { type ArchiveFilters, archiveHref } from '@/lib/archive'

type Props = { filters: ArchiveFilters; totalPages: number }

export function ArchivePagination({ filters, totalPages }: Props) {
  return (
    <NumberedPagination
      page={filters.page}
      totalPages={totalPages}
      hrefFor={(page) => `${archiveHref({ ...filters, page })}#artigos`}
    />
  )
}
