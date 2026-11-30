import { describe, expect, it } from 'bun:test'

import { isPanelItemActive, PANEL_ITEMS } from '../src/lib/panel-nav'

const activeAt = (pathname: string) =>
  PANEL_ITEMS.filter((item) => isPanelItemActive(item.href, pathname)).map((item) => item.label)

describe('panel navigation', () => {
  it.each([
    ['/painel', ['Visão geral']],
    ['/painel/posts', ['Posts']],
    ['/painel/posts/novo', ['Posts']],
    ['/painel/configuracoes', ['Tags e home']],
    ['/painel/postscript', []],
  ])('marks the right item at %s', (pathname, labels) => {
    expect(activeAt(pathname)).toEqual(labels)
  })
})
