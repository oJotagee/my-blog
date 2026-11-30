'use client'

import { useEffect, useRef } from 'react'

/** Barra no topo que enche conforme a página desce. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Direto no estilo: guardar em estado renderizaria a cada pixel rolado.
    function update() {
      const { scrollHeight, clientHeight } = document.documentElement

      const distance = scrollHeight - clientHeight

      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0

      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
    }

    // A altura muda sem rolagem quando as imagens carregam ou a janela muda de tamanho.
    const observer = new ResizeObserver(update)

    observer.observe(document.body)

    window.addEventListener('scroll', update, { passive: true })

    window.addEventListener('resize', update)

    return () => {
      observer.disconnect()

      window.removeEventListener('scroll', update)

      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-foreground"
      // Não usar `scale-x-0`: no Tailwind 4 ele é a propriedade `scale` e anularia o transform.
      style={{ transform: 'scaleX(0)' }}
    />
  )
}
