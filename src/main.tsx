import { Capacitor } from '@capacitor/core'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { createQueryClient } from './lib/queryClient'
import { registerSW } from 'virtual:pwa-register'
import './index.css'

const queryClient = createQueryClient()

// The service worker makes the web app installable and usable offline. The Android
// app already ships its files, and a worker taking control there only forces a reload.
if (!Capacitor.isNativePlatform()) registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
