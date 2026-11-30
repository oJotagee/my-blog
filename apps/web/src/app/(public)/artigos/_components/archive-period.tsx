'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { type ArchiveFilters, archiveHref, PAGE_SIZES } from '@/lib/archive'

const FIELD =
  'h-9 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

const LABEL = 'flex flex-col gap-1.5 font-mono text-[0.625rem] tracking-widest text-faint uppercase'

/** Período, ordem e quantidade: cada mudança vai para o endereço. */
export function ArchivePeriod({ filters }: { filters: ArchiveFilters }) {
  const router = useRouter()

  const [dates, setDates] = useState({ from: filters.from, to: filters.to })

  // "Limpar filtros" e o botão voltar mudam o endereço por fora.
  useEffect(() => {
    setDates({ from: filters.from, to: filters.to })
  }, [filters.from, filters.to])

  function go(changes: Partial<ArchiveFilters>) {
    router.replace(archiveHref({ ...filters, ...changes, page: 1 }), { scroll: false })
  }

  function pick(field: 'from' | 'to', value: string) {
    setDates((current) => ({ ...current, [field]: value }))

    // Enquanto o ano é digitado, o campo passa por valores como 0002.
    if (value === '' || value >= '2000') go({ [field]: value })
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
      <label className={LABEL}>
        De
        <input
          type="date"
          value={dates.from}
          max={dates.to || undefined}
          onChange={(event) => pick('from', event.target.value)}
          className={FIELD}
        />
      </label>
      <label className={LABEL}>
        Até
        <input
          type="date"
          value={dates.to}
          min={dates.from || undefined}
          onChange={(event) => pick('to', event.target.value)}
          className={FIELD}
        />
      </label>
      <label className={LABEL}>
        Ordem
        <select
          value={filters.order}
          onChange={(event) => go({ order: event.target.value === 'oldest' ? 'oldest' : 'recent' })}
          className={FIELD}
        >
          <option value="recent">Mais recentes</option>
          <option value="oldest">Mais antigos</option>
        </select>
      </label>
      <label className={LABEL}>
        Por página
        <select
          value={filters.limit}
          onChange={(event) => go({ limit: Number(event.target.value) })}
          className={FIELD}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
