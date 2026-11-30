import { SidebarTrigger } from '@/components/ui/sidebar'

type Props = { eyebrow: React.ReactNode; title: string; children?: React.ReactNode }

export function PanelHeader({ eyebrow, title, children }: Props) {
  return (
    <header className="flex min-h-24 flex-wrap items-center gap-3 border-b border-border px-5 sm:gap-4 py-5 sm:px-8 lg:px-10">
      <SidebarTrigger className="md:hidden" />
      {/* Largura mínima: o texto quebra ao lado do menu; só as ações descem, se não couberem. */}
      <div className="min-w-28 flex-1">
        <p className="font-mono text-[0.625rem] tracking-wide text-faint sm:tracking-widest uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-xl font-semibold sm:text-2xl tracking-tight">{title}</h1>
      </div>
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </header>
  )
}
