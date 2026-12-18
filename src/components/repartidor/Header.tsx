import { useNavigate } from 'react-router-dom'
import { LogOut, Download, Bell, BellOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { usePWAInstall, usePushNotifications } from '@/lib/pwa'

export default function Header({ nombre }: { nombre: string }) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { canInstall, promptInstall } = usePWAInstall()
  // Avisos de entregas asignadas (en la app iOS: notificaciones nativas).
  const push = usePushNotifications()

  function handleLogout() {
    logout()
    toast.success('Sesión cerrada')
    navigate('/auth/login')
  }

  return (
    <header className="sticky top-0 z-30 bg-stone-950 border-b border-stone-800 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="max-w-lg mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="https://laflorestafloreria.cl/wp-content/uploads/2025/01/cropped-cropped-logo-floresta-1.png"
            alt="La Floresta"
            className="h-8 w-auto object-contain [filter:invert(1)_hue-rotate(180deg)]"
          />
          <div className="h-5 w-px bg-stone-700" />
          <p className="text-sm font-medium text-stone-200">{nombre}</p>
        </div>
        <div className="flex items-center gap-3">
          {push.supported && (
            <button
              onClick={push.subscribed ? push.desactivar : push.activar}
              disabled={push.busy}
              title={push.subscribed ? 'Avisos activados — tocar para desactivar' : 'Activar avisos de entregas'}
              className={`flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-colors disabled:opacity-60 ${
                push.subscribed ? 'text-sage-300' : 'bg-sage-300 text-stone-900'
              }`}
            >
              {push.subscribed ? <Bell className="w-4 h-4" /> : <><BellOff className="w-3.5 h-3.5" /> Avisos</>}
            </button>
          )}
          {canInstall && (
            <button onClick={promptInstall} className="flex items-center gap-1.5 text-sm text-sage-300 hover:text-sage-200 transition-colors">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Instalar</span>
            </button>
          )}
          <button onClick={handleLogout} className="flex items-center gap-1.5 p-2 -mr-2 text-sm text-stone-400 hover:text-red-400 transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  )
}
