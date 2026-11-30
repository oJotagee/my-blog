import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

import { PanelHeader } from './panel-header'

type Props = { eyebrow: string; title: string; next: string }

/** Tela ainda não construída: cabeçalho do painel e o que vai entrar nela. */
export function PanelPage({ eyebrow, title, next }: Props) {
  return (
    <>
      <PanelHeader eyebrow={eyebrow} title={title} />
      <Empty>
        <EmptyHeader>
          <EmptyTitle className="font-mono text-muted-foreground">em construção_</EmptyTitle>
          <EmptyDescription>{next}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </>
  )
}
