import { cn } from 'cn'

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
import { PostStatus, PostTitle, postViews } from './post-summary'

const HEAD = 'px-4 font-mono text-[0.625rem] font-normal tracking-wider text-faint uppercase'

export function PostsTable({ posts }: { posts: AdminPost[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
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
          {posts.map((post) => (
            <TableRow key={post.id}>
              <TableCell className="p-4 whitespace-normal">
                <PostTitle post={post} />
              </TableCell>
              <TableCell className="px-4">
                <PostStatus post={post} />
              </TableCell>
              <TableCell className="px-4 text-xs text-faint">
                {formatPublished(post.updatedAt)}
              </TableCell>
              <TableCell className="px-4 font-mono text-xs text-faint">{postViews(post)}</TableCell>
              <TableCell className="px-4">
                <PostActions post={post} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
