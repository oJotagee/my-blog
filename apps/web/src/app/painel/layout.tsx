import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { auth } from '@/lib/auth'

import { PanelDock } from './_components/panel-dock'
import { PanelSidebar } from './_components/panel-sidebar'

export const metadata: Metadata = {
  title: 'Painel',
  robots: { index: false, follow: false },
}

export default async function PanelLayout({ children }: LayoutProps<'/painel'>) {
  const session = await auth()

  if (!session?.user) redirect('/entrar')

  return (
    <SidebarProvider>
      <PanelSidebar email={session.user.email ?? ''} />
      {/* O espaço no fim impede a dock de cobrir o último botão. */}
      <SidebarInset className="min-w-0 pb-[calc(env(safe-area-inset-bottom)+6rem)] md:pb-0">
        {children}
      </SidebarInset>
      <PanelDock email={session.user.email ?? ''} />
    </SidebarProvider>
  )
}
