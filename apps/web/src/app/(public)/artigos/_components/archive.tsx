import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { type ArchiveFilters, archiveHref, toggleTag } from '@/lib/archive'
import type { getPosts, Tag } from '@/lib/blog'

import { PostRow } from '../../_components/post-row'
import { ArchivePagination } from './archive-pagination'
import { ArchivePeriod } from './archive-period'
import { ArchiveSearch } from './archive-search'
import { ArchiveViewSwitch } from './archive-view-switch'
import { PostCard } from './post-card'

type Props = {
  filters: ArchiveFilters
  posts: Awaited<ReturnType<typeof getPosts>>
  tags: Tag[]
}

function emptyState(filtered: boolean, beyondLastPage: boolean) {
  if (beyondLastPage) return { title: 'essa página não existe_', action: 'Voltar ao começo' }

  if (filtered) return { title: 'nenhum artigo encontrado_', action: 'Limpar filtros' }

  return { title: 'ainda não há artigos publicados_', action: null }
}

export function Archive({ filters, posts, tags }: Props) {
  const { q, tags: selected, from, to, order, limit, view } = filters

  const filtered = Boolean(q || selected.length || from || to || order !== 'recent')

  const empty = emptyState(filtered, posts.total > 0)

  const offset = (posts.page - 1) * posts.limit

  // Limpar os filtros não muda a forma de ver.
  const cleared = archiveHref({ limit, view })

  const chips = [{ id: 'all', name: 'Todos', slug: '' }, ...tags]

  return (
    <section className="mx-auto max-w-6xl px-5 pt-28 pb-16 sm:px-6 sm:pt-36">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Todos os artigos
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Leituras, experimentos e decisões técnicas documentadas sem atalhos.
          </p>
        </div>
        <ArchiveSearch filters={filters} />
      </div>

      <nav aria-label="Filtrar por tag" className="mt-10 flex gap-2 overflow-x-auto p-1 pb-3">
        {chips.map((chip) => {
          const active = chip.slug ? selected.includes(chip.slug) : selected.length === 0

          const next = chip.slug ? toggleTag(selected, chip.slug) : []

          return (
            <Link
              key={chip.id}
              href={archiveHref({ ...filters, tags: next, page: 1 })}
              scroll={false}
              aria-current={active ? 'true' : undefined}
              className={buttonVariants({
                variant: active ? 'solid' : 'outline',
                size: 'sm',
                className: 'font-mono text-xs',
              })}
            >
              {chip.name}
            </Link>
          )
        })}
      </nav>

      <div className="mt-4">
        <ArchivePeriod filters={filters} />
      </div>

      <div className="mt-8 mb-3 flex items-center justify-between gap-3">
        <p role="status" className="font-mono text-xs text-faint">
          {posts.items.length > 0 && posts.totalPages > 1
            ? `${offset + 1}–${offset + posts.items.length} de ${posts.total} artigos`
            : `${posts.total} ${posts.total === 1 ? 'artigo' : 'artigos'}`}
        </p>
        <div className="flex items-center gap-4">
          {filtered && (
            <Link
              href={cleared}
              scroll={false}
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Limpar filtros
            </Link>
          )}
          <ArchiveViewSwitch filters={filters} />
        </div>
      </div>

      {posts.items.length === 0 ? (
        <Empty className="rounded-none border-y border-border py-16">
          <EmptyHeader>
            <EmptyTitle className="font-mono text-muted-foreground">{empty.title}</EmptyTitle>
          </EmptyHeader>
          {empty.action && (
            <EmptyContent>
              <Link href={cleared} scroll={false} className={buttonVariants({ variant: 'link' })}>
                {empty.action}
              </Link>
            </EmptyContent>
          )}
        </Empty>
      ) : view === 'cards' ? (
        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.items.map((post, index) => (
            <PostCard key={post.id} number={offset + index + 1} post={post} />
          ))}
        </div>
      ) : (
        <div className="border-b border-border">
          {posts.items.map((post, index) => (
            <PostRow key={post.id} number={offset + index + 1} post={post} />
          ))}
        </div>
      )}

      {posts.totalPages > 1 && posts.items.length > 0 && (
        <ArchivePagination filters={filters} totalPages={posts.totalPages} />
      )}
    </section>
  )
}
