import { FileTextIcon, LayoutGridIcon, SettingsIcon } from 'lucide-react'

// Usados pela barra lateral e pela dock do celular.
export const PANEL_ITEMS = [
  { href: '/painel', label: 'Visão geral', icon: LayoutGridIcon },
  { href: '/painel/posts', label: 'Posts', icon: FileTextIcon },
  { href: '/painel/configuracoes', label: 'Tags e home', icon: SettingsIcon },
]

export function isPanelItemActive(href: string, pathname: string) {
  // "/painel" é prefixo de todos, então só vale quando for igual.
  if (href === '/painel') return pathname === href

  return pathname === href || pathname.startsWith(`${href}/`)
}
