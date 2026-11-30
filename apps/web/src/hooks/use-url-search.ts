import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

const DEBOUNCE_MS = 350

/** Campo de busca que grava o termo na URL. `hrefFor` precisa ser estável (useCallback). */
export function useUrlSearch(q: string, hrefFor: (q: string) => string) {
  const router = useRouter()

  const sent = useRef(q)

  const [value, setValue] = useState(q)

  const [pending, startTransition] = useTransition()

  // Só sobrescreve o campo quando a URL muda por fora, como em "Limpar filtros".
  useEffect(() => {
    if (q === sent.current) return

    sent.current = q

    setValue(q)
  }, [q])

  useEffect(() => {
    const next = value.trim()

    if (next === sent.current) return

    const timer = setTimeout(() => {
      sent.current = next

      startTransition(() => router.replace(hrefFor(next), { scroll: false }))
    }, DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [value, hrefFor, router])

  return { value, setValue, pending }
}
