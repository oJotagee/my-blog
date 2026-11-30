import { ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import type { Post } from '@/lib/blog'

import { PostRow } from './post-row'
import { SectionLabel } from './section-label'

export function RecentPosts({ number, posts }: { number: string; posts: Post[] }) {
  return (
    <section id="artigos" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-6 sm:py-24">
      <SectionLabel number={number} label="ARQUIVO" />

      <h2 className="mt-10 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
        Artigos recentes
      </h2>
      <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
        Leituras, experimentos e decisões técnicas documentadas sem atalhos.
      </p>

      <div className="mt-10 border-b border-border">
        {posts.map((post, index) => (
          <PostRow key={post.id} number={index + 1} post={post} />
        ))}

        {posts.length === 0 && (
          <p className="border-t border-border py-16 text-center font-mono text-sm text-muted-foreground">
            ainda não há artigos publicados_
          </p>
        )}
      </div>

      {posts.length > 0 && (
        <div className="mt-8 flex justify-center">
          <Link href="/artigos" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Ver todos os artigos
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </div>
      )}
    </section>
  )
}
