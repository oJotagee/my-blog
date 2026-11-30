import { ArrowUpRightIcon } from 'lucide-react'
import Link from 'next/link'

import type { Post } from '@/lib/blog'
import { formatPublished, twoDigits } from '@/lib/format'

export function PostCard({ number, post }: { number: number; post: Post }) {
  return (
    <article className="group relative flex min-w-0 flex-col rounded-lg border border-border p-5 transition-colors hover:border-line-strong hover:bg-card">
      <span className="font-mono text-xs text-faint tabular-nums">{twoDigits(number)}</span>
      <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-faint">
        {post.tags.map((tag) => (
          <span key={tag.id}>{tag.name}</span>
        ))}
      </div>
      <h2 className="mt-3 text-xl font-semibold tracking-tight break-words transition-colors group-hover:text-white">
        {/* O ::after estica o link para o card inteiro ser clicável. */}
        <Link href={`/artigos/${post.slug}`} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </h2>
      {post.summary && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.summary}
        </p>
      )}
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <p className="font-mono text-[11px] text-faint">{formatPublished(post.publishedAt)}</p>
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-md border border-line-strong text-muted-foreground transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background"
        >
          <ArrowUpRightIcon className="size-4" />
        </span>
      </div>
    </article>
  )
}
