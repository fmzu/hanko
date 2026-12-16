import { toProcessLockLabel } from "#/lock/to-process-lock-label"
import type { ProcessLockHolder } from "#/lock/types"

/** ほかのプロセスが鍵を持っていて取れなかったことを表す。holder は持っている側の情報（中身が読めなければ null） */
export class ProcessLockBusyError extends Error {
  constructor(readonly holder: ProcessLockHolder | null) {
    super(
      holder === null
        ? "ほかの処理が鍵を持っている"
        : `ほかで${toProcessLockLabel(holder.purpose)}中`,
    )
    this.name = "ProcessLockBusyError"
    Object.freeze(this)
  }
}
