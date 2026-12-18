import { useEffect, useState } from 'react'

const QUERY = '(max-width: 640px)'

/** true en pantallas de teléfono; se actualiza si cambia el tamaño o la orientación. */
export function useEsMovil(): boolean {
  const [esMovil, setEsMovil] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = () => setEsMovil(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return esMovil
}
