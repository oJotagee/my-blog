import { z } from 'zod'

const text = z.string().nullable()

export const siteSchema = z.object({
  heroEyebrow: text,
  heroTitle: text,
  heroSubtitle: text,
  aboutTitle: text,
  aboutText: text,
  authorName: text,
  authorBio: text,
  city: text,
  githubUrl: text,
  portfolioUrl: text,
  footerNote: text,
  footerYear: z.number().nullable(),
  featuredPostId: text,
})

export type SiteSettings = z.infer<typeof siteSchema>

/** No formulário todo campo é texto; vazio vira `null` ao salvar. */
export type SiteForm = Record<keyof SiteSettings, string>

export function toSiteForm(settings: SiteSettings) {
  return Object.fromEntries(
    Object.entries(settings).map(([key, value]) => [key, String(value ?? '')]),
  ) as SiteForm
}

const URL_FIELDS = [
  ['githubUrl', 'GitHub'],
  ['portfolioUrl', 'portfólio'],
] as const

export function toSiteSettings(form: SiteForm) {
  for (const [field, name] of URL_FIELDS) {
    const value = form[field].trim()

    if (value && !z.url({ protocol: /^https?$/ }).safeParse(value).success) {
      return { error: `O endereço do ${name} precisa começar com http.` }
    }
  }

  const year = form.footerYear.trim()

  if (year && !/^(20\d\d|2100)$/.test(year)) {
    return { error: 'O ano precisa estar entre 2000 e 2100.' }
  }

  const values = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [key, value.trim() || null]),
  )

  return { settings: siteSchema.parse({ ...values, footerYear: year ? Number(year) : null }) }
}
