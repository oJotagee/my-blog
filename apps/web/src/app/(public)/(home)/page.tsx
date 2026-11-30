import { connection } from 'next/server'

import { ReadingProgress } from '@/components/reading-progress'
import { NO_FILTERS } from '@/lib/archive'
import { getPosts, getSite, getTags } from '@/lib/blog'

import { About } from '../_components/about'
import { FeaturedPost } from '../_components/featured-post'
import { Hero } from '../_components/hero'
import { RecentPosts } from '../_components/recent-posts'
import { SiteFooter } from '../_components/site-footer'
import { SiteHeader } from '../_components/site-header'

const RECENT = 4

export default async function Home() {
  // Montada a cada visita: sem isto o build congelaria a lista de artigos.
  await connection()

  const [site, posts, tags] = await Promise.all([
    getSite(),
    getPosts(NO_FILTERS, RECENT),
    getTags(),
  ])

  const sections = site.featuredPost ? ['01', '02', '03'] : ['', '01', '02']

  return (
    <>
      <ReadingProgress />
      <SiteHeader portfolioUrl={site.portfolioUrl} />
      <main className="flex-1">
        <Hero
          site={site}
          postCount={posts.total}
          tagCount={tags.length}
          nextHref={site.featuredPost ? '#destaque' : '#artigos'}
        />
        {site.featuredPost && <FeaturedPost number={sections[0] ?? ''} post={site.featuredPost} />}
        <RecentPosts number={sections[1] ?? ''} posts={posts.items} />
        <About number={sections[2] ?? ''} title={site.aboutTitle} text={site.aboutText} />
      </main>
      <SiteFooter site={site} />
    </>
  )
}
