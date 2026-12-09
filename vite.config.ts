import { defineConfig } from "vite-plus"

// ワークスペース全体のフォーマット設定(vp fmt)
export default defineConfig({
  fmt: {
    semi: false,
    ignorePatterns: ["dist/**", "bun.lock"],
  },
})
