import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const apiOrigin = "http://127.0.0.1:7420"

/**
 * 画面の組み立て。開発中は API を hanko serve（127.0.0.1:7420）へ渡す。
 * API は Host と書きこみの Origin が自分のものかを見るので、渡すときに serve のものへ書きかえる。
 * Origin は開発サーバー自身の画面から来たときだけ書きかえる（ほかのサイトからの書きこみは、そのまま serve に断らせる）。
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    proxy: {
      "/api": {
        target: apiOrigin,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyRequest, request) => {
            if (request.headers.origin !== `http://${request.headers.host}`) {
              return
            }

            proxyRequest.setHeader("origin", apiOrigin)
          })
        },
      },
    },
  },
  build: { outDir: "dist", emptyOutDir: true },
})
