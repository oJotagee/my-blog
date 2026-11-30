import { Skeleton } from '@/components/ui/skeleton'

import { HeaderSkeleton } from '../../_components/header-skeleton'

const CHIPS = ['w-[3.75rem]', 'w-11', 'w-24', 'w-[4.5rem]', 'w-28', 'w-28', 'w-16', 'w-20']

// As medidas acompanham as da página de artigos, para nada pular quando ela chega.
export default function Loading() {
  return (
    <div aria-busy="true" role="status" aria-label="Carregando" className="flex-1">
      <HeaderSkeleton />

      <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 sm:px-6 sm:pt-36">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <div className="flex h-10 items-center sm:h-12">
              <Skeleton className="h-8 w-72 max-w-full sm:h-10 sm:w-[22rem]" />
            </div>
            <div className="mt-4 max-w-md">
              <div className="flex h-[1.625rem] items-center">
                <Skeleton className="h-3.5 w-full max-w-[26rem]" />
              </div>
              <div className="flex h-[1.625rem] items-center">
                <Skeleton className="h-3.5 w-28" />
              </div>
            </div>
          </div>
          <div className="flex h-[2.8125rem] items-center gap-3 border-b border-line-strong">
            <Skeleton className="size-4" />
            <Skeleton className="h-3.5 w-40" />
          </div>
        </div>

        <div className="mt-10 flex gap-2 overflow-hidden p-1 pb-3">
          {CHIPS.map((width, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lista fixa, sem identidade própria.
            <Skeleton key={index} className={`h-8 shrink-0 ${width}`} />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:flex">
          {['sm:w-[8.9375rem]', 'sm:w-[8.9375rem]', 'sm:w-[9.3125rem]', 'sm:w-24'].map(
            (width, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: lista fixa, sem identidade própria.
              <div key={index} className={width}>
                <div className="flex h-[0.9375rem] items-center">
                  <Skeleton className="h-2.5 w-10" />
                </div>
                <Skeleton className="mt-1.5 h-9 w-full" />
              </div>
            ),
          )}
        </div>

        <div className="mt-8 mb-3 flex h-8 items-center justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-[4.25rem]" />
        </div>

        <div className="border-b border-border">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="grid gap-5 border-t border-border py-8 sm:grid-cols-[3rem_1fr_auto] sm:gap-6 sm:py-10"
            >
              <Skeleton className="h-3 w-5" />
              <div>
                <Skeleton className="h-3 w-32" />
                <Skeleton className="mt-4 h-7 w-3/4 sm:h-8" />
                <Skeleton className="mt-4 h-3.5 w-full max-w-2xl" />
                <Skeleton className="mt-2.5 h-3.5 w-1/3" />
              </div>
              <div className="flex items-end justify-between gap-6 sm:flex-col">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="size-10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
