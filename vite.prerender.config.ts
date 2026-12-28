// Build config for the landing page prerender (server-side render at build time only).
// Kept separate from vite.config.ts so the dev server's SSR loading of the API is unaffected.
import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const __dirname = import.meta.dirname

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@contracts": path.resolve(__dirname, "./contracts"),
      "@db": path.resolve(__dirname, "./db"),
      "db": path.resolve(__dirname, "./db"),
    },
  },
  envDir: path.resolve(__dirname),
  ssr: { noExternal: true },
  logLevel: "warn",
  build: {
    ssr: path.resolve(__dirname, "src/entry-server.tsx"),
    outDir: path.resolve(__dirname, "dist/ssr"),
    emptyOutDir: true,
  },
})
