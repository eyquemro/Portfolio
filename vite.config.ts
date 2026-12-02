import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// En local, /api/rootme est relayé vers Root-Me. La clé se met dans un fichier .env.local
// (non versionné) : ROOTME_API_KEY=...  — en production, c'est le Worker Cloudflare qui relaie.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/rootme': {
          target: 'https://api.www.root-me.org',
          changeOrigin: true,
          rewrite: () => '/auteurs/886940',
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (env.ROOTME_API_KEY) proxyReq.setHeader('Cookie', `api_key=${env.ROOTME_API_KEY}`)
            })
          },
        },
      },
    },
  }
})
