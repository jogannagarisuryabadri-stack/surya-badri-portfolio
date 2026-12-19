import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Prevent Windows EBUSY file-lock crashes when copying media files into public/
      ignored: ['**/public/**'],
    },
  },
})
