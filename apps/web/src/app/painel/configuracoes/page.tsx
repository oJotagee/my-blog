import type { Metadata } from 'next'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { PanelHeader } from '../_components/panel-header'
import { getTags } from '../_data-access/get-tags'
import { getAdminPosts } from '../posts/_data-access/get-admin-posts'
import { HomeForm } from './_components/home-form'
import { TagsPanel } from './_components/tags-panel'
import { getSite } from './_data-access/get-site'

export const metadata: Metadata = { title: 'Tags e home' }

export default async function SettingsPage() {
  const [tags, settings, published] = await Promise.all([
    getTags(),
    getSite(),
    getAdminPosts({ q: '', status: 'published', page: 1, limit: 50 }),
  ])

  return (
    <>
      <PanelHeader eyebrow="Organização e aparência" title="Tags e configuração da home" />
      <div className="w-full max-w-360 px-5 pt-6 pb-16 sm:px-8 lg:px-10">
        <Tabs defaultValue="tags" className="gap-6">
          <TabsList variant="line">
            <TabsTrigger value="tags">Tags</TabsTrigger>
            <TabsTrigger value="home">Página inicial</TabsTrigger>
          </TabsList>
          <TabsContent value="tags">
            <TagsPanel tags={tags} />
          </TabsContent>
          {/* Montado mesmo escondido, para o texto em edição não sumir na troca de aba. */}
          <TabsContent value="home" keepMounted>
            <HomeForm settings={settings} posts={published.items} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
