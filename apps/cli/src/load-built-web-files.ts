import { resolve } from "node:path"
import type { WebFiles } from "@hanko/api/types"
import { scanWebFiles } from "@/scan-web-files"

/** ソースから動かすときの画面のファイル。`bun run build` で組み立てた apps/web/dist から読む */
export function loadBuiltWebFiles(): Promise<WebFiles> {
  return scanWebFiles(resolve(import.meta.dir, "..", "..", "web", "dist"))
}
