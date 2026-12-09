import type { CheckRun } from "@hanko/core/check/types"

/** 確認のコマンド1つの合否を言葉にする（時間切れで止めたものは、そう分ける） */
export function toRunLabel(run: CheckRun): string {
  if (run.passed) {
    return "合格"
  }

  if (run.timedOut) {
    return "時間切れ"
  }

  return "不合格"
}
