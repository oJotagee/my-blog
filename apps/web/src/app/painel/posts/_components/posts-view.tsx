'use client'

import { cn } from 'cn'
import { LayoutGridIcon, ListIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-mobile'
import { POSTS_VIEW_COOKIE, type PostsView } from '@/lib/panel-view'

const OPTIONS = [
  { value: 'list', label: 'Ver em lista', icon: ListIcon },
  { value: 'cards', label: 'Ver em cards', icon: LayoutGridIcon },
] as const

type Props = { saved?: PostsView; list: React.ReactNode; cards: React.ReactNode }

export function PostsViewSwitch({ saved, list, cards }: Props) {
  const [choice, setChoice] = useState(saved)

  const isMobile = useIsMobile()

  const current = choice ?? (isMobile ? 'cards' : 'list')

  function choose(view: PostsView) {
    setChoice(view)

    // Cookie, e não localStorage: o servidor já monta a visualização escolhida.
    // biome-ignore lint/suspicious/noDocumentCookie: a Cookie Store API não existe em todo navegador.
    document.cookie = `${POSTS_VIEW_COOKIE}=${view}; path=/painel; max-age=31536000; samesite=lax`
  }

  return (
    <div className="mt-6">
      <fieldset className="mb-3 flex justify-end gap-1">
        <legend className="sr-only">Visualização</legend>
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={current === value}
            className={cn(current === value ? 'bg-border text-foreground' : 'text-faint')}
            onClick={() => choose(value)}
          >
            <Icon aria-hidden="true" />
          </Button>
        ))}
      </fieldset>
      {/* Sem escolha, o CSS decide, para o celular não piscar a lista antes. */}
      {choice !== 'cards' && <div className={cn(!choice && 'hidden md:block')}>{list}</div>}
      {choice !== 'list' && <div className={cn(!choice && 'md:hidden')}>{cards}</div>}
    </div>
  )
}
