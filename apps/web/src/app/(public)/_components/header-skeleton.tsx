import { Skeleton } from '@/components/ui/skeleton'

export function HeaderSkeleton() {
  return (
    <header className="fixed inset-x-0 top-0 border-b border-border">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
        <p className="font-mono text-sm font-semibold tracking-tight">
          jg<span className="text-faint">/</span>blog
        </p>
        <div className="flex items-center gap-3 sm:gap-6">
          <Skeleton className="hidden h-3.5 w-11 sm:block" />
          <Skeleton className="hidden h-3.5 w-10 sm:block" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    </header>
  )
}
