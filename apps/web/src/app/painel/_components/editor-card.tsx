type Props = { title: string; action?: React.ReactNode; children: React.ReactNode }

export function EditorCard({ title, action, children }: Props) {
  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[0.8125rem] font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
