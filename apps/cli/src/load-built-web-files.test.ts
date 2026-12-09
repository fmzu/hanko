import { expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { loadBuiltWebFiles } from "@/load-built-web-files"

test("apps/web/dist を読み、組み立ててあれば index.html が入っている", async () => {
  const built = existsSync(resolve(import.meta.dir, "..", "..", "web", "dist", "index.html"))
  const webFiles = await loadBuiltWebFiles()

  expect(webFiles.has("/index.html")).toBe(built)
})
