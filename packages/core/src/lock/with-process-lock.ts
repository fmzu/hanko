import { rm } from "node:fs/promises"
import { getProcessLockPath } from "#/lock/get-process-lock-path"
import { waitProcessLock } from "#/lock/wait-process-lock"
import type { ProcessLockHolder, ProcessLockPurpose } from "#/lock/types"

type Props = {
  cwd: string
  purpose: ProcessLockPurpose
  /** true なら、ほかが持っている間は取れるまで待つ。false なら待たずに ProcessLockBusyError を返す */
  wait: boolean
  /** 待ち始めに1回だけ、持っている相手を知らせる（中身が読めなければ null） */
  onWait: (holder: ProcessLockHolder | null) => void
}

/**
 * プロセスをまたいだ鍵（`<.git>/hanko/merge.lock`）を取ってから task を流し、終わったら（失敗しても）返す。
 * 見回りは確認を流す間ずっと鍵を持つので、別プロセスのマージと入れ先・記録を同時に書かないために使う。
 * 取れなかった理由は Error で返す。
 */
export async function withProcessLock<T>(props: Props, task: () => Promise<T>): Promise<T | Error> {
  const path = await getProcessLockPath(props.cwd)

  if (path instanceof Error) {
    return path
  }

  const taken = await waitProcessLock({ ...props, path, notified: false })

  if (taken instanceof Error) {
    return taken
  }

  try {
    return await task()
  } finally {
    await rm(path, { force: true })
  }
}
