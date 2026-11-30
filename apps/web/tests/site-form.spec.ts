import { describe, expect, test } from 'bun:test'

import { type SiteSettings, toSiteForm, toSiteSettings } from '../src/lib/site-form'

const settings: SiteSettings = {
  heroEyebrow: null,
  heroTitle: 'Aprender,\nescrever.',
  heroSubtitle: null,
  aboutTitle: null,
  aboutText: null,
  authorName: 'Autor',
  authorBio: 'Sem campo na tela',
  city: null,
  githubUrl: 'https://github.com/x',
  portfolioUrl: null,
  footerNote: null,
  footerYear: 2026,
  featuredPostId: null,
}

describe('site form', () => {
  test('keeps every value after a round trip', () => {
    expect(toSiteSettings(toSiteForm(settings))).toEqual({ settings })
  })

  test('rejects bad addresses and years', () => {
    const form = toSiteForm(settings)

    expect(toSiteSettings({ ...form, portfolioUrl: 'meusite' }).error).toContain('portfólio')

    expect(toSiteSettings({ ...form, footerYear: '1999' }).error).toContain('ano')
  })
})
