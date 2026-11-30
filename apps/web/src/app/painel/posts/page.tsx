import { PlusIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { NumberedPagination } from '@/components/numbered-pagination'
import { buttonVariants } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { panelPostsHref, parsePanelPostFilters } from '@/lib/panel-posts'

import { PanelHeader } from '../_components/panel-header'
import { PostsTable } from './_components/posts-table'
import { PostsToolbar } from './_components/posts-toolbar'
import { getAdminPosts } from './_data-access/get-admin-posts'

export const metadata: Metadata = { title: 'Posts' }

export default async function PostsPage({ searchParams }: PageProps<'/painel/posts'>) {
  const filters = parsePanelPostFilters(await searchParams)

  const { items, counts, page, limit, total, totalPages } = await getAdminPosts(filters)

  // Apagar o último post de uma página deixaria a lista vazia nela.
  if (items.length === 0 && total > 0) {
    redirect(panelPostsHref({ ...filters, page: totalPages }))
  }

  const filtered = Boolean(filters.q || filters.status)

  const first = (page - 1) * limit + 1

  return (
    <>
      <PanelHeader eyebrow="Conteúdo" title="Posts">
        <Link href="/painel/posts/novo" className={buttonVariants({ variant: 'solid' })}>
          <PlusIcon />
          Criar post
        </Link>
      </PanelHeader>
      <div className="w-full max-w-360 px-5 pt-6 pb-16 sm:px-8 lg:px-10">
        <PostsToolbar filters={filters} counts={counts} />
        {items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle className="font-mono text-muted-foreground">nenhum post_</EmptyTitle>
              <EmptyDescription>
                {filtered ? 'Nada encontrado com esses filtros.' : 'Ainda não há posts.'}
              </EmptyDescription>
            </EmptyHeader>
            {filtered && (
              <Link href="/painel/posts" className={buttonVariants({ variant: 'outline' })}>
                Limpar filtros
              </Link>
            )}
          </Empty>
        ) : (
          <>
            <PostsTable posts={items} />
            <p className="mt-5 text-xs text-faint">
              Mostrando {first}–{first + items.length - 1} de {total}
            </p>
            {totalPages > 1 && (
              <NumberedPagination
                page={page}
                totalPages={totalPages}
                hrefFor={(target) => panelPostsHref({ ...filters, page: target })}
              />
            )}
          </>
        )}
      </div>
    </>
  )
}
