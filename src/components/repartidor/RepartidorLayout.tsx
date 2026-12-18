import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { estiloBarraEstado } from '@/lib/appNativa'
import { useAuth } from '@/context/AuthContext'
import Header from './Header'

export default function RepartidorLayout() {
  const { user } = useAuth()
  useEffect(() => { estiloBarraEstado('light') }, [])
  return (
    <div className="min-h-dvh bg-stone-50">
      <Header nombre={user?.nombre ?? ''} />
      <main className="max-w-lg mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
