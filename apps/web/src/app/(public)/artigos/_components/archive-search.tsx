'use client'

import { LoaderCircleIcon, SearchIcon } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'

import { Kbd } from '@/components/ui/kbd'
import { useUrlSearch } from '@/hooks/use-url-search'
import { type ArchiveFilters, archiveHref } from '@/lib/archive'

export function ArchiveSearch({ filters }: { filters: ArchiveFilters }) {
  const input = useRef<HTMLInputElement>(null)

  // Buscar volta à primeira página e mantém os outros filtros.
  const hrefFor = useCallback(
    (next: string) => archiveHref({ ...filters, q: next, page: 1 }),
    [filters],
  )

  const { value, setValue, pending } = useUrlSearch(filters.q, hrefFor)

  useEffect(() => {
    function focusOnSlash(event: KeyboardEvent) {
      const typing =
        event.target instanceof Element &&
        event.target.closest('input, textarea, [contenteditable]')

      if (event.key !== '/' || typing) return

      event.preventDefault()

      input.current?.focus()
    }

    window.addEventListener('keydown', focusOnSlash)

    return () => window.removeEventListener('keydown', focusOnSlash)
  }, [])

  const Icon = pending ? LoaderCircleIcon : SearchIcon

  return (
    <label className="flex items-center gap-3 border-b border-line-strong py-3 transition-colors focus-within:border-foreground">
      <Icon
        aria-hidden="true"
        className={pending ? 'size-4 shrink-0 animate-spin' : 'size-4 shrink-0'}
      />
      <span className="sr-only">Buscar artigos</span>
      <input
        ref={input}
        type="search"
        value={value}
        maxLength={100}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Buscar por assunto..."
        className="w-full bg-transparent text-sm outline-none placeholder:text-faint"
      />
      <Kbd className="hidden sm:inline-flex">/</Kbd>
    </label>
  )
}
