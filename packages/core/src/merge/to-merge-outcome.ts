import type { MergedPr, MergeOutcome } from "#/merge/types"

/** mergePr の戻り値を結果の形にする。null は前で止まったので試していない */
export function toMergeOutcome(prId: string, merged: MergedPr | Error | null): MergeOutcome {
  if (merged === null) {
    return {
      prId,
      status: "skipped",
      mergeSha: null,
      reason: "前の PR で止まったので試していない",
      warning: null,
    }
  }

  if (merged instanceof Error) {
    return { prId, status: "stopped", mergeSha: null, reason: merged.message, warning: null }
  }

  return {
    prId,
    status: "merged",
    mergeSha: merged.mergeSha,
    reason: null,
    warning: merged.warning,
  }
}
