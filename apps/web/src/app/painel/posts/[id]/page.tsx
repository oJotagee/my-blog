import type { Metadata } from 'next'
import { getTags } from '../../_data-access/get-tags'
import { getPost } from '../_data-access/get-post'
import { PostEditor } from './_components/post-editor'

export const metadata: Metadata = { title: 'Editar post' }

export default async function EditPostPage({ params }: PageProps<'/painel/posts/[id]'>) {
  const { id } = await params

  const [post, tags] = await Promise.all([getPost(id), getTags()])

  return <PostEditor key={post.id} post={post} tags={tags} />
}
