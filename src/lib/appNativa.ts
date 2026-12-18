// Puente con la app iOS (Expo + WebView). La app marca window.__LAFLORESTA_APP__
// antes de cargar la página y responde a los mensajes con un evento
// 'lafloresta-app' en window. Fuera de la app nada de esto se usa.

declare global {
  interface Window {
    __LAFLORESTA_APP__?: { plataforma: string }
    ReactNativeWebView?: { postMessage: (data: string) => void }
  }
}

export type EstadoPushApp =
  | { permiso: 'granted'; token: string }
  | { permiso: 'denied' | 'undetermined'; token: null }

export const enApp = (): boolean =>
  typeof window !== 'undefined' && !!window.__LAFLORESTA_APP__ && !!window.ReactNativeWebView

let siguienteId = 1

function preguntarApp(tipo: 'push:estado' | 'push:activar', timeoutMs = 60_000): Promise<EstadoPushApp> {
  return new Promise((resolve, reject) => {
    if (!enApp()) { reject(new Error('Fuera de la app')); return }
    const id = siguienteId++
    const timer = setTimeout(() => { limpiar(); reject(new Error('La app no respondió')) }, timeoutMs)
    const onRespuesta = (e: Event) => {
      const d = (e as CustomEvent).detail as { tipo?: string; id?: number; error?: string } & Partial<EstadoPushApp>
      if (d?.tipo !== 'push' || d.id !== id) return
      limpiar()
      if (d.error) reject(new Error(d.error))
      else resolve({ permiso: d.permiso, token: d.token } as EstadoPushApp)
    }
    const limpiar = () => { clearTimeout(timer); window.removeEventListener('lafloresta-app', onRespuesta) }
    window.addEventListener('lafloresta-app', onRespuesta)
    window.ReactNativeWebView!.postMessage(JSON.stringify({ tipo, id }))
  })
}

/** Estado del permiso y token actual, sin mostrar el diálogo de iOS. */
export const estadoPushApp = () => preguntarApp('push:estado', 10_000)

/** Pide el permiso de iOS (si aún no se decidió) y devuelve el token. */
export const activarPushApp = () => preguntarApp('push:activar')

// Último token registrado en el backend, para darlo de baja al cerrar sesión.
const CLAVE_TOKEN = 'floresta_push_app_token'
// El usuario desactivó los avisos desde el menú: no re-registrar al abrir.
const CLAVE_APAGADO = 'floresta_push_app_off'

export const tokenRegistrado = (): string | null => {
  try { return localStorage.getItem(CLAVE_TOKEN) } catch { return null }
}
export const recordarToken = (token: string | null) => {
  try { if (token) localStorage.setItem(CLAVE_TOKEN, token); else localStorage.removeItem(CLAVE_TOKEN) } catch { /* sin storage */ }
}
export const pushApagado = (): boolean => {
  try { return localStorage.getItem(CLAVE_APAGADO) === '1' } catch { return false }
}
export const marcarPushApagado = (apagado: boolean) => {
  try { if (apagado) localStorage.setItem(CLAVE_APAGADO, '1'); else localStorage.removeItem(CLAVE_APAGADO) } catch { /* sin storage */ }
}

/**
 * Color del texto de la barra de estado en la app: 'dark' sobre encabezados
 * claros, 'light' sobre encabezados oscuros. Fuera de la app no hace nada.
 */
export function estiloBarraEstado(estilo: 'dark' | 'light'): void {
  if (enApp()) window.ReactNativeWebView!.postMessage(JSON.stringify({ tipo: 'barra', estilo }))
}
