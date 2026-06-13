import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = parseInt(env.VITE_PORT ?? '8080', 10)

  return {
    plugins: [tailwindcss(), react()],
    base: '/admin/',
    server: {
      port,
    },
  }
})
