'use client'

import { cn } from 'cn'
import { useState } from 'react'

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { type Dashboard, PERIODS, type Period, summarizePeriod } from '@/lib/dashboard'
import { formatDay } from '@/lib/format'

import { EditorCard } from './editor-card'

const visits = (count: number) =>
  `${count.toLocaleString('pt-BR')} ${count === 1 ? 'visita' : 'visitas'}`

export function ViewsChart({ daily }: { daily: Dashboard['daily'] }) {
  const [period, setPeriod] = useState<Period>(30)

  const [table, setTable] = useState(false)

  const { days, max, total } = summarizePeriod(daily, period)

  // Três datas bastam para situar o eixo; uma por barra não cabe.
  const ticks = [days[0], days[Math.floor((days.length - 1) / 2)], days.at(-1)]

  return (
    <EditorCard
      title="Visitas"
      action={
        <fieldset className="flex gap-1">
          <legend className="sr-only">Período</legend>
          {PERIODS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === period}
              onClick={() => setPeriod(option)}
              className={cn(
                'rounded px-2 py-1 font-mono text-[0.625rem] transition-colors',
                option === period
                  ? 'bg-border text-foreground'
                  : 'text-faint hover:text-foreground',
              )}
            >
              {option} dias
            </button>
          ))}
        </fieldset>
      }
    >
      <p className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold">{total.toLocaleString('pt-BR')}</span>
        <span className="text-xs text-muted-foreground">
          {total === 1 ? 'visita' : 'visitas'} em {period} dias
        </span>
      </p>

      {max === 0 ? (
        <p className="grid h-40 place-items-center border-b border-border text-xs text-faint">
          Nenhuma visita no período.
        </p>
      ) : (
        <div>
          <p className="border-b border-border pb-1 font-mono text-[0.5625rem] text-faint">
            {max.toLocaleString('pt-BR')}
          </p>
          <TooltipProvider>
            <ul className="flex h-40 items-stretch gap-0.5 border-b border-line-strong">
              {days.map((day) => {
                const label = `${formatDay(day.date)}: ${visits(day.views)}`

                return (
                  <li key={day.date} className="min-w-0 flex-1">
                    {/* A área de toque é a coluna inteira, não só a barra. */}
                    <Tooltip>
                      <TooltipTrigger
                        aria-label={label}
                        className="group flex size-full items-end justify-center"
                      >
                        <span
                          className={cn(
                            'w-full max-w-6 rounded-t bg-muted-foreground transition-colors group-hover:bg-foreground group-focus-visible:bg-foreground',
                            day.views > 0 && 'min-h-0.5',
                          )}
                          style={{ height: `${day.percent}%` }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                  </li>
                )
              })}
            </ul>
          </TooltipProvider>
        </div>
      )}

      <div className="flex justify-between font-mono text-[0.5625rem] text-faint uppercase">
        {ticks.map((day) => day && <span key={day.date}>{formatDay(day.date).slice(0, 6)}</span>)}
      </div>

      <button
        type="button"
        aria-expanded={table}
        onClick={() => setTable((open) => !open)}
        className="text-xs text-faint underline underline-offset-4 hover:text-foreground"
      >
        {table ? 'Esconder tabela' : 'Ver em tabela'}
      </button>
      {table && (
        <div className="max-h-56 overflow-y-auto pr-4">
          <table className="w-full text-left text-xs">
            <thead className="text-faint">
              <tr>
                <th className="py-1 font-normal">Dia</th>
                <th className="py-1 text-right font-normal">Visitas</th>
              </tr>
            </thead>
            <tbody>
              {days.toReversed().map((day) => (
                <tr key={day.date} className="border-t border-border">
                  <td className="py-1.5">{formatDay(day.date)}</td>
                  <td className="py-1.5 text-right font-mono">
                    {day.views.toLocaleString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </EditorCard>
  )
}
