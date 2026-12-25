import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { readableClassName } from './classNames.js'
import { contentSecurityPolicy } from './contentSecurityPolicy.js'
import { firebaseConfig } from './src/firebaseConfig.js'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [
    react(),
    contentSecurityPolicy({
      apiUrl: loadEnv(mode, import.meta.dirname).VITE_API_URL,
      signInUrl: `https://${firebaseConfig.authDomain}`,
    }),
  ],
  css: { modules: { generateScopedName: readableClassName } },
  // Small files go into the code itself, but the page's security policy only allows fonts that are files.
  build: { assetsInlineLimit: (file) => (file.endsWith('.woff') ? false : undefined) },
  // GitHub Pages serves the site from /watchnext/, so production builds use that path.
  // The dev server stays at the root (http://localhost:5173/). VITE_BASE_PATH can override it.
  base: process.env.VITE_BASE_PATH || (command === 'build' ? '/watchnext/' : '/'),
}))
