import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  // In development the API calls go to the Vite server and are proxied to
  // each service, so the app and the APIs share one origin, as they do
  // behind nginx. The session cookies then work exactly as in production.
  // The defaults are the ports docker-compose exposes; override them in
  // .env.local if you run a service elsewhere.
  const userService = env.DEV_USER_SERVICE_URL || 'http://localhost:8081'
  const backend = env.DEV_BACKEND_URL || 'http://localhost:8082'
  const paymentService = env.DEV_PAYMENT_SERVICE_URL || 'http://localhost:8083'
  const target = (url: string) => ({ target: url, changeOrigin: true, xfwd: true })

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/user': target(userService),
        '/product': target(backend),
        '/order': target(backend),
        '/api/v1/cart': target(backend),
        '/api/v1/payment': target(paymentService),
      },
    },
  }
})
