import { useEffect } from 'react'

const MESSAGE = 'Há alterações não salvas. Sair mesmo assim?'

/** Avisa antes de fechar a aba ou seguir um link com alterações pendentes. */
export function useLeaveWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return

    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()

    // O App Router não tem evento de saída: o clique no link é barrado antes dele.
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null

      if (!link || link.getAttribute('target') === '_blank' || window.confirm(MESSAGE)) return

      event.preventDefault()

      event.stopPropagation()
    }

    window.addEventListener('beforeunload', beforeUnload)

    document.addEventListener('click', click, true)

    return () => {
      window.removeEventListener('beforeunload', beforeUnload)

      document.removeEventListener('click', click, true)
    }
  }, [dirty])
}
