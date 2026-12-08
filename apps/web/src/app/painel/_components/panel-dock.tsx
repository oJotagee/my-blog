'use client'

import { cn } from 'cn'
import { CircleUserRoundIcon, LogOutIcon, ShieldCheckIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { isPanelItemActive, PANEL_ITEMS } from '@/lib/panel-nav'

import { logout } from '../_actions/logout'

const ITEM =
  'grid size-13 place-items-center rounded-2xl outline-none transition active:scale-90 focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-6'

const IDLE = 'text-muted-foreground hover:text-foreground'

export function PanelDock({ email }: { email: string }) {
  const pathname = usePathname()

  const [accountOpen, setAccountOpen] = useState(false)

  return (
    <nav
      aria-label="Painel"
      // A faixa ocupa a largura toda: só a dock recebe o toque.
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 flex justify-center px-4 md:hidden"
    >
      <ul className="pointer-events-auto flex items-center gap-2 rounded-[1.75rem] border border-white/10 bg-card/60 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl backdrop-saturate-150">
        {PANEL_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isPanelItemActive(href, pathname)

          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={cn(ITEM, active ? 'bg-foreground text-background' : IDLE)}
              >
                <Icon aria-hidden="true" />
              </Link>
            </li>
          )
        })}
        <li aria-hidden="true" className="h-8 w-px bg-line-strong" />
        <li>
          <Popover open={accountOpen} onOpenChange={setAccountOpen}>
            <PopoverTrigger
              aria-label="Conta"
              className={cn(
                ITEM,
                IDLE,
                'data-popup-open:bg-white/10 data-popup-open:text-foreground',
              )}
            >
              <CircleUserRoundIcon aria-hidden="true" />
            </PopoverTrigger>
            {/* Menu flutuante sobre o ícone, no mesmo vidro da dock. */}
            <PopoverContent
              side="top"
              align="end"
              alignOffset={-8}
              sideOffset={18}
              className="w-60 gap-0 overflow-hidden rounded-2xl bg-card/70 p-0 shadow-2xl shadow-black/60 ring-white/10 backdrop-blur-xl backdrop-saturate-150 md:hidden"
            >
              <div className="border-b border-white/10 px-4 py-3">
                <PopoverTitle className="text-xs">Administrador</PopoverTitle>
                <PopoverDescription className="truncate text-xs">{email}</PopoverDescription>
              </div>
              <Link
                href="/painel/seguranca"
                onClick={() => setAccountOpen(false)}
                className="flex h-12 w-full items-center justify-between px-4 text-sm outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/10 active:bg-white/15 border-b border-white/10"
              >
                Segurança
                <ShieldCheckIcon aria-hidden="true" className="size-4" />
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="flex h-12 w-full items-center justify-between px-4 text-sm outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/10 active:bg-white/15"
                >
                  Sair do painel
                  <LogOutIcon aria-hidden="true" className="size-4" />
                </button>
              </form>
            </PopoverContent>
          </Popover>
        </li>
      </ul>
    </nav>
  )
}
