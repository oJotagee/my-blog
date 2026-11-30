import { formatPublished } from '@/lib/format'

import type { AdminPost } from '../_data-access/get-admin-posts'
import { PostActions } from './post-actions'
import { PostStatus, PostTitle, postViews } from './post-summary'

export function PostsCards({ posts }: { posts: AdminPost[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {posts.map((post) => (
        <li
          key={post.id}
          className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4"
        >
          <div>
            <PostStatus post={post} />
            <div className="mt-3 wrap-break-word">
              <PostTitle post={post} />
            </div>
          </div>
          <dl className="mt-auto flex gap-8 text-xs">
            <div>
              <dt className="font-mono text-[0.5625rem] text-faint uppercase">Atualizado</dt>
              <dd className="mt-1 text-muted-foreground">{formatPublished(post.updatedAt)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.5625rem] text-faint uppercase">Visitas</dt>
              <dd className="mt-1 font-mono text-muted-foreground">{postViews(post)}</dd>
            </div>
          </dl>
          <div className="border-t border-border pt-3">
            <PostActions post={post} />
          </div>
        </li>
      ))}
    </ul>
  )
}
