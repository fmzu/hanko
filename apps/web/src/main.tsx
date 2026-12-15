import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "@/shell/app"
import "@/styles.css"

/** 読めなかったら、くり返さずにすぐ理由を出す（相手は手元の serve なので、やり直しは「もう一度読む」で足りる） */
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
const root = document.getElementById("root")

if (root === null) {
  throw new Error("#root が無い")
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
