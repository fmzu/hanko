import { hostname } from "node:os"
import { open, rm } from "node:fs/promises"
import type { ProcessLockHolder, ProcessLockPurpose } from "#/lock/types"

type Props = {
  path: string
  purpose: ProcessLockPurpose
}

/**
 * 鍵のファイルを排他的に作り、自分の情報を書く。すでにあれば "exists"（ほかの誰かが持っている）。
 * 作ると同時に取り合いが決まるので、2つのプロセスが同時に取ることは無い。
 * 書けなかったときは作ったファイルを消す（中身の無い鍵が残ると、誰も取れなくなるため）。
 */
export async function createProcessLockFile(props: Props): Promise<true | "exists" | Error> {
  const handle = await open(props.path, "wx").catch((error: unknown) =>
    error instanceof Error ? error : new Error(String(error)),
  )

  if (handle instanceof Error) {
    return "code" in handle && handle.code === "EEXIST" ? "exists" : handle
  }

  const holder: ProcessLockHolder = {
    pid: process.pid,
    hostname: hostname(),
    purpose: props.purpose,
    startedAt: new Date().toISOString(),
  }

  const written = await handle
    .writeFile(JSON.stringify(holder))
    .then(() => true as const)
    .catch((error: unknown) => (error instanceof Error ? error : new Error(String(error))))

  await handle.close().catch(() => null)

  if (written instanceof Error) {
    await rm(props.path, { force: true }).catch(() => null)
  }

  return written
}
