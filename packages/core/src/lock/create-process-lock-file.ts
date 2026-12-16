import { hostname } from "node:os"
import { open } from "node:fs/promises"
import type { ProcessLockHolder, ProcessLockPurpose } from "#/lock/types"

type Props = {
  path: string
  purpose: ProcessLockPurpose
}

/**
 * 鍵のファイルを排他的に作り、自分の情報を書く。すでにあれば "exists"（ほかの誰かが持っている）。
 * 作ると同時に取り合いが決まるので、2つのプロセスが同時に取ることは無い。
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

  try {
    await handle.writeFile(JSON.stringify(holder))

    return true
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error))
  } finally {
    await handle.close()
  }
}
