'use client'

import { LogOutIcon, ShieldCheckIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'

import { isPanelItemActive, PANEL_ITEMS } from '@/lib/panel-nav'

import { logout } from '../_actions/logout'

export function PanelSidebar({ email }: { email: string }) {
  const pathname = usePathname()

  const { isMobile } = useSidebar()

  // No celular quem navega é a dock; sem isto o atalho de teclado ainda abriria a gaveta.
  if (isMobile) return null

  return (
    <Sidebar>
      <SidebarHeader className="h-16 justify-center border-b border-border px-5">
        <p className="font-mono text-sm font-semibold">
          jg<span className="text-faint">/</span>admin
        </p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {PANEL_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isPanelItemActive(href, pathname)

              return (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    isActive={active}
                    render={<Link href={href} aria-current={active ? 'page' : undefined} />}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-4">
        <div className="mb-2 min-w-0 px-2">
          <p className="text-xs font-medium">Administrador</p>
          <p className="truncate text-xs text-faint">{email}</p>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === '/painel/seguranca'}
              render={<Link href="/painel/seguranca" />}
            >
              <ShieldCheckIcon />
              <span>Segurança</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <form action={logout}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton type="submit">
                <LogOutIcon />
                <span>Sair do painel</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </form>
      </SidebarFooter>
    </Sidebar>
  )
}
