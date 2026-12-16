import { mkdir, rm } from "node:fs/promises"
import { dirname } from "node:path"
import { createProcessLockFile } from "#/lock/create-process-lock-file"
import { isRemovableProcessLock } from "#/lock/is-removable-process-lock"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { readProcessLockHolder } from "#/lock/read-process-lock-holder"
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
  const made = await mkdir(dirname(props.path), { recursive: true }).catch((error: unknown) =>
    error instanceof Error ? error : new Error(String(error)),
  )

  if (made instanceof Error) {
    return made
  }

  const created = await createProcessLockFile(props)

  if (created !== "exists") {
    return created
  }

  const holder = await readProcessLockHolder(props.path)

  if (!(await isRemovableProcessLock(props.path, holder))) {
    return new ProcessLockBusyError(holder)
  }

  await rm(props.path, { force: true }).catch(() => null)

  return takeProcessLock(props)
}
