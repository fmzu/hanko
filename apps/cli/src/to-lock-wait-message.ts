import { toProcessLockLabel } from "@hanko/core/lock/to-process-lock-label"
import type { ProcessLockHolder } from "@hanko/core/lock/types"

/**
 * 鍵が空くのを待っていることを知らせる文（改行で終わる）。持ち主が分からなければ pid は出さない。
 * 持ち主が別の PC で止まった鍵などは自動では消さないので、手で消せるように場所も出す。
 */
export function toLockWaitMessage(holder: ProcessLockHolder | null, path: string): string {
  const help = `Ctrl+C でやめる。ずっと空かなければ ${path} を消す`

  if (holder === null) {
    return `ほかの処理が終わるのを待っている（${help}）\n`
  }

  return `${toProcessLockLabel(holder.purpose)}が終わるのを待っている（pid ${holder.pid}。${help}）\n`
}
