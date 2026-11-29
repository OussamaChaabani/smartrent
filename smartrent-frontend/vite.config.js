import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // L'API n'autorise que cette adresse : mieux vaut une erreur qu'un autre port
  server: { port: 5173, strictPort: true },
})
