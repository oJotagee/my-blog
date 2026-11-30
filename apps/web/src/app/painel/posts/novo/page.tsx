import type { Metadata } from 'next'

import { PanelHeader } from '../../_components/panel-header'
import { NewPostForm } from './_components/new-post-form'

export const metadata: Metadata = { title: 'Novo post' }

export default function NewPostPage() {
  return (
    <>
      <PanelHeader eyebrow="Novo conteúdo" title="Criar post" />
      <NewPostForm />
    </>
  )
}
