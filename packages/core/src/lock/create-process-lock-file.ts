import { mkdir, open } from "node:fs/promises"
import { dirname } from "node:path"
import type { ProcessLockPurpose } from "#/lock/types"
import { writeProcessLockHolder } from "#/lock/write-process-lock-holder"

type Props = {
  path: string
  purpose: ProcessLockPurpose
}

/**
 * 鍵のファイルを排他的に作り、自分の情報を書く。すでにあれば "exists"（ほかの誰かが持っている）。
 * 作ると同時に取り合いが決まるので、2つのプロセスが同時に取ることは無い。
 * 置き場所のフォルダが無ければ作る。書けなかったときは作ったファイルを消す。
 */
export async function createProcessLockFile(props: Props): Promise<true | "exists" | Error> {
  const made = await mkdir(dirname(props.path), { recursive: true }).catch((error: unknown) =>
    error instanceof Error ? error : new Error(String(error)),
  )

  if (made instanceof Error) {
    return made
  }

  const handle = await open(props.path, "wx").catch((error: unknown) =>
    error instanceof Error ? error : new Error(String(error)),
  )

  if (handle instanceof Error) {
    return "code" in handle && handle.code === "EEXIST" ? "exists" : handle
  }

  return writeProcessLockHolder({ handle, ...props })
}
