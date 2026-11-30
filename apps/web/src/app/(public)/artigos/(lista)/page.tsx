import type { Metadata } from 'next'

import { parseFilters } from '@/lib/archive'
import { getPosts, getSite, getTags } from '@/lib/blog'

import { SiteFooter } from '../../_components/site-footer'
import { SiteHeader } from '../../_components/site-header'
import { Archive } from '../_components/archive'

export const metadata: Metadata = {
  title: 'Artigos',
  description: 'Todos os artigos sobre o que estudo e leio.',
}

export default async function ArticlesPage({ searchParams }: PageProps<'/artigos'>) {
  const filters = parseFilters(await searchParams)

  const [site, posts, tags] = await Promise.all([getSite(), getPosts(filters), getTags()])

  return (
    <>
      <SiteHeader portfolioUrl={site.portfolioUrl} />
      <main className="flex-1">
        <Archive filters={filters} posts={posts} tags={tags} />
      </main>
      <SiteFooter site={site} />
    </>
  )
}
