import { cn } from 'cn'
import { ArrowUpRightIcon } from 'lucide-react'
import Link from 'next/link'

import type { AdminPost } from '../_data-access/get-admin-posts'

// Partes do post que a lista e os cards mostram do mesmo jeito.
export function PostTitle({ post }: { post: AdminPost }) {
  return (
    <>
      <Link
        href={`/painel/posts/${post.id}`}
        className="text-[0.8125rem] font-medium underline-offset-4 hover:underline"
      >
        {post.title}
      </Link>
      {post.status === 'published' && (
        <Link
          href={`/artigos/${post.slug}`}
          target="_blank"
          aria-label={`Ver "${post.title}" no blog`}
          className="ml-2 inline-block align-middle text-faint hover:text-foreground"
        >
          <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
        </Link>
      )}
      <p className="mt-1.5 font-mono text-[0.5625rem] text-faint">
        {post.tags.map((tag) => tag.name).join(' · ') || 'sem tags'}
      </p>
    </>
  )
}

export function PostStatus({ post }: { post: AdminPost }) {
  const published = post.status === 'published'

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-2 py-1 text-[0.625rem] text-muted-foreground">
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', published ? 'bg-foreground' : 'bg-faint')}
      />
      {published ? 'Publicado' : 'Rascunho'}
    </span>
  )
}

export function postViews({ status, views }: AdminPost) {
  return status === 'published' || views > 0 ? views.toLocaleString('pt-BR') : '—'
}
