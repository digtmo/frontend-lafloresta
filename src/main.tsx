import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Toaster
        position={window.matchMedia('(max-width: 767px)').matches ? 'top-center' : 'top-right'}
        // Bajo el notch / barra de estado en la app iOS.
        containerStyle={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
        toastOptions={{ duration: 3500, style: { borderRadius: '14px', fontSize: '14px' } }}
      />
    </AuthProvider>
  </React.StrictMode>
)
