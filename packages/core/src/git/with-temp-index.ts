import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

/** 一時フォルダに index の置き場を作って work を呼び、終わったら（失敗しても）片付ける */
export async function withTempIndex<T>(
  work: (indexFile: string) => Promise<T>,
): Promise<T | Error> {
  const folder = await mkdtemp(join(tmpdir(), "hanko-index-")).catch(
    (error) => new Error(`一時フォルダを作れない: ${String(error)}`),
  )

  if (folder instanceof Error) {
    return folder
  }

  try {
    return await work(join(folder, "index"))
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
}
