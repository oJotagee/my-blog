'use client'

import { cn } from 'cn'
import { LoaderCircleIcon, SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { useCallback } from 'react'

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useUrlSearch } from '@/hooks/use-url-search'
import { type PanelPostFilters, panelPostsHref } from '@/lib/panel-posts'

import type { AdminPosts } from '../_data-access/get-admin-posts'

const TABS = [
  { label: 'Todos', status: undefined, count: 'all' },
  { label: 'Publicados', status: 'published', count: 'published' },
  { label: 'Rascunhos', status: 'draft', count: 'draft' },
] as const

type Props = { filters: PanelPostFilters; counts: AdminPosts['counts'] }

export function PostsToolbar({ filters: { q, status }, counts }: Props) {
  const hrefFor = useCallback((next: string) => panelPostsHref({ q: next, status }), [status])

  const { value, setValue, pending } = useUrlSearch(q, hrefFor)

  const Icon = pending ? LoaderCircleIcon : SearchIcon

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <nav
        aria-label="Filtrar por status"
        className="flex w-fit gap-1 rounded-md border border-border bg-card p-1"
      >
        {TABS.map((tab) => (
          <Link
            key={tab.label}
            href={panelPostsHref({ q, status: tab.status })}
            aria-current={tab.status === status ? 'page' : undefined}
            className={cn(
              'rounded px-3 py-1.5 text-xs transition-colors',
              tab.status === status
                ? 'bg-border text-foreground'
                : 'text-faint hover:text-foreground',
            )}
          >
            {tab.label}
            <span className="ml-2 font-mono text-[0.5625rem]">{counts[tab.count]}</span>
          </Link>
        ))}
      </nav>
      <InputGroup className="sm:max-w-68">
        <InputGroupAddon>
          <Icon aria-hidden="true" className={pending ? 'animate-spin' : undefined} />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={value}
          maxLength={100}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Buscar posts..."
          aria-label="Buscar posts"
        />
      </InputGroup>
    </div>
  )
}
