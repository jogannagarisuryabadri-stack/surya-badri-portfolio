import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Avoid watching large local videos while still detecting new public images.
      ignored: ['**/public/videos/**'],
    },
  },
})
