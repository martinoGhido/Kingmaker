import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Su GitHub Pages il sito è servito da https://<utente>.github.io/Kingmaker/
  base: command === 'build' ? '/Kingmaker/' : '/',
}))
