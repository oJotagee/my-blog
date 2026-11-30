import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { pageItems } from '@/lib/archive'

type Props = { page: number; totalPages: number; hrefFor: (page: number) => string }

export function NumberedPagination({ page, totalPages, hrefFor }: Props) {
  return (
    <Pagination className="mt-8">
      <PaginationContent className="font-mono text-xs">
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={hrefFor(page - 1)} />
          </PaginationItem>
        )}
        {pageItems(page, totalPages).map((item, index) => (
          <PaginationItem key={item === 'gap' ? `gap-${index}` : item}>
            {item === 'gap' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={hrefFor(item)}
                isActive={item === page}
                aria-label={`Página ${item}`}
              >
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        {page < totalPages && (
          <PaginationItem>
            <PaginationNext href={hrefFor(page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  )
}
