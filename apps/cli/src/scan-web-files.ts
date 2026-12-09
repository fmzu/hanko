import { existsSync } from "node:fs"
import { join } from "node:path"
import type { WebFiles } from "@hanko/api/types"

/** 組み立てた画面のフォルダの中のファイルを、URL のパス → ファイルのパスにする。まだ組み立てていなければ空 */
export async function scanWebFiles(webDist: string): Promise<WebFiles> {
  if (!existsSync(join(webDist, "index.html"))) {
    return new Map()
  }

  const webFiles = new Map<string, string>()

  for await (const relative of new Bun.Glob("**/*").scan({ cwd: webDist })) {
    webFiles.set(`/${relative.replaceAll("\\", "/")}`, join(webDist, relative))
  }

  return webFiles
}
