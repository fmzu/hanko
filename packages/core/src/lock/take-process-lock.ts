import { createProcessLockFile } from "#/lock/create-process-lock-file"
import { isRemovableProcessLock } from "#/lock/is-removable-process-lock"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { parseProcessLockHolder } from "#/lock/parse-process-lock-holder"
import { readLockText } from "#/lock/read-lock-text"
import { reclaimStaleLock } from "#/lock/reclaim-stale-lock"
import type { ProcessLockPurpose } from "#/lock/types"

type Props = {
  path: string
  purpose: ProcessLockPurpose
}

/**
 * 鍵を1回だけ取りにいく。ほかが持っていれば ProcessLockBusyError。持ち主が死んで残った古い鍵と、
 * 中身が読めないまま時間がたった鍵は消して取り直す（プロセスが途中で止められても、次から永久に取れなくならないように）。
 */
export async function takeProcessLock(props: Props): Promise<true | ProcessLockBusyError | Error> {
  const created = await createProcessLockFile(props)

  if (created !== "exists") {
    return created
  }

  const text = await readLockText(props.path)
  const holder = parseProcessLockHolder(text)

  const removable = await isRemovableProcessLock(props.path, holder)

  if (!removable || !(await reclaimStaleLock({ path: props.path, staleText: text }))) {
    return new ProcessLockBusyError(holder)
  }

  return takeProcessLock(props)
}
