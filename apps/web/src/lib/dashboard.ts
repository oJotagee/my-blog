import { z } from 'zod'

const count = z.number()

export const dashboardSchema = z.object({
  posts: z.object({ published: count, drafts: count }),
  tags: count,
  views: z.object({ total: count, last7Days: count, last30Days: count }),
  daily: z.array(z.object({ date: z.string(), views: count })),
  topPosts: z.array(z.object({ id: z.string(), title: z.string(), views: count })),
})

export type Dashboard = z.infer<typeof dashboardSchema>

export const PERIODS = [7, 30] as const

export type Period = (typeof PERIODS)[number]

/** Últimos dias da série, com a altura de cada barra em relação ao maior dia. */
export function summarizePeriod(daily: Dashboard['daily'], period: Period) {
  const days = daily.slice(-period)

  const max = Math.max(0, ...days.map((day) => day.views))

  return {
    max,
    total: days.reduce((sum, day) => sum + day.views, 0),
    days: days.map((day) => ({ ...day, percent: max ? (day.views / max) * 100 : 0 })),
  }
}
