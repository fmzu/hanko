import { isAbandonedLockFile } from "#/lock/is-abandoned-lock-file"
import { isStaleProcessLock } from "#/lock/is-stale-process-lock"
import type { ProcessLockHolder } from "#/lock/types"

/** ほかの鍵を消して取り直してよいか。持ち主が読めれば古い鍵か、読めなければ捨てられた鍵かで決める */
export async function isRemovableProcessLock(
  path: string,
  holder: ProcessLockHolder | null,
): Promise<boolean> {
  if (holder === null) {
    return isAbandonedLockFile(path, Date.now())
  }

  return isStaleProcessLock(holder)
}
