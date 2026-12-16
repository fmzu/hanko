import { toProcessLockLabel } from "@hanko/core/lock/to-process-lock-label"
import type { ProcessLockHolder } from "@hanko/core/lock/types"

/** 鍵が空くのを待っていることを知らせる文（改行で終わる）。持ち主が分からなければ pid は出さない */
export function toLockWaitMessage(holder: ProcessLockHolder | null): string {
  if (holder === null) {
    return "ほかの処理が終わるのを待っている（Ctrl+C でやめる）\n"
  }

  return `${toProcessLockLabel(holder.purpose)}が終わるのを待っている（pid ${holder.pid}。Ctrl+C でやめる）\n`
}
