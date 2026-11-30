import { cn } from 'cn'
import { ArrowUpRightIcon } from 'lucide-react'
import Link from 'next/link'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatPublished } from '@/lib/format'

import type { AdminPost } from '../_data-access/get-admin-posts'
import { PostActions } from './post-actions'

const HEAD = 'px-4 font-mono text-[0.625rem] font-normal tracking-wider text-faint uppercase'

export function PostsTable({ posts }: { posts: AdminPost[] }) {
  return (
    <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
      <Table className="min-w-3xl">
        <TableHeader>
          <TableRow>
            <TableHead className={cn(HEAD, 'w-2/5')}>Post</TableHead>
            <TableHead className={HEAD}>Status</TableHead>
            <TableHead className={HEAD}>Atualizado</TableHead>
            <TableHead className={HEAD}>Visitas</TableHead>
            <TableHead className={HEAD}>
              <span className="sr-only">Ações</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => {
            const published = post.status === 'published'

            return (
              <TableRow key={post.id}>
                <TableCell className="p-4 whitespace-normal">
                  <Link
                    href={`/painel/posts/${post.id}`}
                    className="text-[0.8125rem] font-medium underline-offset-4 hover:underline"
                  >
                    {post.title}
                  </Link>
                  {published && (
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
                </TableCell>
                <TableCell className="px-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-2 py-1 text-[0.625rem] text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-1.5 rounded-full',
                        published ? 'bg-foreground' : 'bg-faint',
                      )}
                    />
                    {published ? 'Publicado' : 'Rascunho'}
                  </span>
                </TableCell>
                <TableCell className="px-4 text-xs text-faint">
                  {formatPublished(post.updatedAt)}
                </TableCell>
                <TableCell className="px-4 font-mono text-xs text-faint">
                  {published || post.views > 0 ? post.views.toLocaleString('pt-BR') : '—'}
                </TableCell>
                <TableCell className="px-4">
                  <PostActions post={post} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
