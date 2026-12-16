import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type ViteDevServer } from 'vite'
import { createConfiguredApp } from './server/assessmentConfig'

function assessmentApi(): Plugin {
  const attach = (server: Pick<ViteDevServer, 'config' | 'middlewares'>) => {
    const app = createConfiguredApp(server.config.root)
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?', 1)[0]
      if (path === '/api' || path?.startsWith('/api/')) app(req, res)
      else next()
    })
  }
  return { name: 'assessment-api', configureServer: attach, configurePreviewServer: attach }
}

export default defineConfig({
  plugins: [react(), tailwind(), assessmentApi()],
})
