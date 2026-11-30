import { PlusIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { formatShortDate, twoDigits } from '@/lib/format'

import { EditorCard } from './_components/editor-card'
import { PanelHeader } from './_components/panel-header'
import { ViewsChart } from './_components/views-chart'
import { getDashboard } from './_data-access/get-dashboard'

export const metadata: Metadata = { title: 'Visão geral' }

const today = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'full',
})

const number = (value: number) => value.toLocaleString('pt-BR')

export default async function OverviewPage() {
  const now = new Date()

  const { posts, tags, views, daily, topPosts } = await getDashboard()

  const stats = [
    { label: 'Posts publicados', value: posts.published },
    { label: 'Rascunhos', value: posts.drafts },
    {
      label: 'Visitas em 30 dias',
      value: views.last30Days,
      note: `${number(views.total)} desde o início`,
    },
    { label: 'Tags', value: tags },
  ]

  return (
    <>
      <PanelHeader
        eyebrow={
          <>
            <span className="md:hidden">{formatShortDate(now)}</span>
            <span className="hidden md:inline">{today.format(now)}</span>
          </>
        }
        title="Visão geral"
      >
        <Link href="/painel/posts/novo" className={buttonVariants({ variant: 'solid' })}>
          <PlusIcon />
          Novo post
        </Link>
      </PanelHeader>
      <div className="w-full max-w-360 space-y-6 px-5 pt-6 pb-16 sm:px-8 lg:px-10">
        <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col bg-card p-5">
              <dt className="order-2 mt-2 text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="order-1 text-3xl font-semibold tracking-tight">
                {number(stat.value)}
              </dd>
              {stat.note && (
                <dd className="order-3 mt-3 font-mono text-[0.625rem] text-faint">{stat.note}</dd>
              )}
            </div>
          ))}
        </dl>

        <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
          <ViewsChart daily={daily} />
          <EditorCard
            title="Posts mais vistos"
            action={
              <Link href="/painel/posts" className="text-xs text-faint hover:text-foreground">
                Ver todos
              </Link>
            }
          >
            <p className="text-xs text-faint">Últimos 30 dias</p>
            {topPosts.length === 0 ? (
              <p className="text-xs text-faint">Nenhuma visita no período.</p>
            ) : (
              <ol>
                {topPosts.map((post, index) => (
                  <li
                    key={post.id}
                    className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-3 border-t border-border py-3"
                  >
                    <span className="font-mono text-[0.625rem] text-faint">
                      {twoDigits(index + 1)}
                    </span>
                    <Link
                      href={`/painel/posts/${post.id}`}
                      className="truncate text-xs underline-offset-4 hover:underline"
                    >
                      {post.title}
                    </Link>
                    <span className="font-mono text-[0.625rem] text-faint">
                      {number(post.views)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </EditorCard>
        </div>
      </div>
    </>
  )
}
