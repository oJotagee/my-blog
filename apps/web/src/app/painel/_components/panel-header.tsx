import { SidebarTrigger } from '@/components/ui/sidebar'

type Props = { eyebrow: string; title: string; children?: React.ReactNode }

export function PanelHeader({ eyebrow, title, children }: Props) {
  return (
    <header className="flex min-h-24 flex-wrap items-center gap-4 border-b border-border px-5 py-5 sm:px-8 lg:px-10">
      <SidebarTrigger className="md:hidden" />
      <div>
        <p className="font-mono text-[0.625rem] tracking-widest text-faint uppercase">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </header>
  )
}
