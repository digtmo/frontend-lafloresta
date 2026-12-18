import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BellOff, BellRing, ChevronRight, LogOut, MoreHorizontal, PanelLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { usePushNotifications, type EstadoPush } from '@/lib/pwa'
import { estiloBarraEstado } from '@/lib/appNativa'
import { apiFetch } from '@/lib/api'
import Sidebar, { NAV } from './Sidebar'

// Pestañas fijas de la barra inferior en móvil; el resto queda en "Más".
const TABS = ['/admin/pedidos', '/admin/dashboard', '/admin/crm', '/admin/repartidores']
const ETIQUETA_CORTA: Record<string, string> = { '/admin/crm': 'CRM' }
const LOGO = 'https://laflorestafloreria.cl/wp-content/uploads/2025/01/cropped-cropped-logo-floresta-1.png'

/**
 * Escritorio: menú lateral fijo (se puede ocultar).
 * Móvil / app iOS: barra superior + barra de pestañas fijas, como una app nativa;
 * las secciones que no caben se abren desde "Más" en una hoja inferior.
 */
export default function AdminShell() {
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)
  const [masAbierto, setMasAbierto] = useState(false)
  const { pathname } = useLocation()
  // Un solo estado de notificaciones para el menú lateral y la hoja "Más":
  // así el token de la app se registra una vez por apertura.
  const push = usePushNotifications()

  useEffect(() => { setMasAbierto(false) }, [pathname])
  useEffect(() => { estiloBarraEstado('dark') }, [])

  const enTab = TABS.some((t) => pathname.startsWith(t))

  return (
    <div className="flex h-dvh overflow-hidden bg-stone-100/60">
      <div className={`hidden md:block shrink-0 transition-[width] duration-200 ${desktopCollapsed ? 'w-0 overflow-hidden' : 'w-64'}`}>
        <Sidebar onCollapse={() => setDesktopCollapsed(true)} push={push} />
      </div>

      {desktopCollapsed && (
        <button
          onClick={() => setDesktopCollapsed(false)}
          className="hidden md:flex fixed top-3 left-3 z-[60] items-center justify-center w-9 h-9 rounded-lg bg-white border border-stone-200 shadow-sm text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors"
          title="Mostrar menú"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden shrink-0 z-30 bg-white/85 backdrop-blur-xl border-b border-stone-200/70 pt-[env(safe-area-inset-top)]">
          <div className="h-12 px-4 flex items-center justify-between">
            <img src={LOGO} alt="La Floresta" className="h-8 w-auto object-contain" />
            {push.supported && (
              <button
                onClick={push.subscribed ? () => setMasAbierto(true) : push.activar}
                disabled={push.busy}
                className={`flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-colors ${
                  push.subscribed ? 'text-stone-500' : 'bg-stone-900 text-white active:bg-stone-700'
                }`}
              >
                {push.subscribed ? <Bell className="w-4 h-4" /> : <><BellOff className="w-3.5 h-3.5" /> Activar avisos</>}
              </button>
            )}
          </div>
        </header>

        <main className={`flex-1 min-w-0 overflow-auto overscroll-contain transition-[padding] duration-200 ${desktopCollapsed ? 'md:pl-14' : ''}`}>
          <Outlet />
        </main>

        <nav className="md:hidden shrink-0 z-30 bg-white/90 backdrop-blur-xl border-t border-stone-200/70 pb-[env(safe-area-inset-bottom)]">
          <div className="grid grid-cols-5 h-14">
            {TABS.map((href) => {
              const item = NAV.find((n) => n.href === href)!
              const activo = pathname.startsWith(href)
              const Icon = item.icon
              return (
                <Link key={href} to={href} className="flex flex-col items-center justify-center gap-0.5">
                  <span className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${activo ? 'bg-sage-300/40' : ''}`}>
                    <Icon className={`w-5 h-5 ${activo ? 'text-stone-900' : 'text-stone-400'}`} strokeWidth={activo ? 2.25 : 1.75} />
                  </span>
                  <span className={`text-[10.5px] font-medium ${activo ? 'text-stone-900' : 'text-stone-400'}`}>
                    {ETIQUETA_CORTA[href] ?? item.label}
                  </span>
                </Link>
              )
            })}
            <button onClick={() => setMasAbierto(true)} className="flex flex-col items-center justify-center gap-0.5">
              <span className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${!enTab ? 'bg-sage-300/40' : ''}`}>
                <MoreHorizontal className={`w-5 h-5 ${!enTab ? 'text-stone-900' : 'text-stone-400'}`} />
              </span>
              <span className={`text-[10.5px] font-medium ${!enTab ? 'text-stone-900' : 'text-stone-400'}`}>Más</span>
            </button>
          </div>
        </nav>
      </div>

      {masAbierto && <HojaMas push={push} onCerrar={() => setMasAbierto(false)} />}
    </div>
  )
}

function HojaMas({ push, onCerrar }: { push: EstadoPush; onCerrar: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const extra = NAV.filter((n) => !TABS.includes(n.href))

  async function enviarPrueba() {
    try {
      const r = await apiFetch<{ enviadas: number }>('/api/push/test-mio', { method: 'POST' })
      if (r.enviadas > 0) toast.success('Aviso enviado: bloquea el teléfono para verlo')
      else toast.error('No hay teléfonos registrados para tu usuario')
    } catch {
      toast.error('No se pudo enviar el aviso')
    }
  }

  function salir() {
    logout()
    toast.success('Sesión cerrada')
    navigate('/auth/login')
  }

  return (
    <div className="md:hidden fixed inset-0 z-50 flex items-end bg-black/40 animate-[fadeIn_.15s_ease-out]" onClick={onCerrar}>
      <div
        className="w-full bg-stone-50 rounded-t-3xl pb-[max(1rem,env(safe-area-inset-bottom))] animate-[subir_.22s_cubic-bezier(.2,.8,.2,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1"><span className="w-10 h-1 rounded-full bg-stone-300" /></div>

        <div className="px-5 pt-2 pb-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-stone-900 text-white flex items-center justify-center font-semibold">
            {(user?.nombre ?? '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-stone-900 truncate">{user?.nombre}</p>
            <p className="text-xs text-stone-500 truncate">{user?.email}</p>
          </div>
        </div>

        <div className="mx-4 rounded-2xl bg-white border border-stone-200/70 divide-y divide-stone-100 overflow-hidden">
          {extra.map(({ href, label, icon: Icon }) => (
            <Link key={href} to={href} className="flex items-center gap-3 px-4 py-3.5 active:bg-stone-50">
              <Icon className="w-5 h-5 text-stone-500" />
              <span className="flex-1 text-[15px] text-stone-800">{label}</span>
              <ChevronRight className="w-4 h-4 text-stone-300" />
            </Link>
          ))}
          {push.supported && (
            <button
              onClick={push.subscribed ? push.desactivar : push.activar}
              disabled={push.busy}
              className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-stone-50 disabled:opacity-60"
            >
              {push.subscribed ? <Bell className="w-5 h-5 text-sage-600" /> : <BellOff className="w-5 h-5 text-stone-500" />}
              <span className="flex-1 text-left text-[15px] text-stone-800">Avisos de pedidos nuevos</span>
              <span className={`relative w-11 h-6 rounded-full transition-colors ${push.subscribed ? 'bg-sage-500' : 'bg-stone-300'}`}>
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${push.subscribed ? 'left-[22px]' : 'left-0.5'}`} />
              </span>
            </button>
          )}
        </div>

        {push.subscribed && (
          <div className="mx-4 mt-3 rounded-2xl bg-white border border-stone-200/70 overflow-hidden">
            <button onClick={enviarPrueba} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-stone-50">
              <BellRing className="w-5 h-5 text-stone-500" />
              <span className="flex-1 text-left text-[15px] text-stone-800">Enviar aviso de prueba</span>
            </button>
          </div>
        )}

        <div className="mx-4 mt-3 rounded-2xl bg-white border border-stone-200/70 overflow-hidden">
          <button onClick={salir} className="w-full flex items-center gap-3 px-4 py-3.5 text-red-600 active:bg-red-50">
            <LogOut className="w-5 h-5" />
            <span className="text-[15px] font-medium">Cerrar sesión</span>
          </button>
        </div>
      </div>
    </div>
  )
}
