import { mkdir, writeFile } from "node:fs/promises"
import { dirname } from "node:path"
import { getProcessLockPath } from "#/lock/get-process-lock-path"
import type { ProcessLockHolder } from "#/lock/types"

/** テスト用に、ほかのプロセスが持っているつもりの鍵のファイルを手で置く。置いた場所を返す */
export async function writeProcessLockFile(
  cwd: string,
  holder: ProcessLockHolder,
): Promise<string> {
  const path = await getProcessLockPath(cwd)

  if (path instanceof Error) {
    throw path
  }

  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, JSON.stringify(holder))

  return path
}
