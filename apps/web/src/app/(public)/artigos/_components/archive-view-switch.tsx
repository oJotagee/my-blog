import { LayoutGridIcon, ListIcon } from 'lucide-react'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { type ArchiveFilters, archiveHref } from '@/lib/archive'

const OPTIONS = [
  { view: 'list', label: 'Ver em lista', icon: ListIcon },
  { view: 'cards', label: 'Ver em cards', icon: LayoutGridIcon },
] as const

export function ArchiveViewSwitch({ filters }: { filters: ArchiveFilters }) {
  return (
    <nav aria-label="Visualização" className="flex gap-1">
      {OPTIONS.map(({ view, label, icon: Icon }) => {
        const active = filters.view === view

        return (
          <Link
            key={view}
            href={archiveHref({ ...filters, view })}
            scroll={false}
            replace
            aria-label={label}
            aria-current={active ? 'true' : undefined}
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon-sm',
              className: active ? 'bg-border text-foreground' : 'text-faint',
            })}
          >
            <Icon aria-hidden="true" />
          </Link>
        )
      })}
    </nav>
  )
}
