import { hostname } from "node:os"
import { rm } from "node:fs/promises"
import type { FileHandle } from "node:fs/promises"
import type { ProcessLockHolder, ProcessLockPurpose } from "#/lock/types"

type Props = {
  handle: FileHandle
  path: string
  purpose: ProcessLockPurpose
}

/**
 * 作ったばかりの鍵のファイルに自分の情報を書いて閉じる。書けなかったときはファイルを消して Error
 * （中身の無い鍵が残ると、時間がたつまで誰も取れなくなるため）。
 */
export async function writeProcessLockHolder(props: Props): Promise<true | Error> {
  const holder: ProcessLockHolder = {
    pid: process.pid,
    hostname: hostname(),
    purpose: props.purpose,
    startedAt: new Date().toISOString(),
  }
  const written = await props.handle
    .writeFile(JSON.stringify(holder))
    .then(() => true as const)
    .catch((error: unknown) => (error instanceof Error ? error : new Error(String(error))))

  await props.handle.close().catch(() => null)

  if (written instanceof Error) {
    await rm(props.path, { force: true }).catch(() => null)
  }

  return written
}
