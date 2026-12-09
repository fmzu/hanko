import type { MergeOutcome } from "@hanko/core/merge/types"

/** まとめてマージ1件の結果を言葉にする（止まった理由・入れたあとの注意も付ける）。まだ決まっていなければ null で「待っている」 */
export function toOutcomeLabel(outcome: MergeOutcome | null): string {
  if (outcome === null) {
    return "待っている"
  }

  const labels: Record<MergeOutcome["status"], string> = {
    merged: "入った",
    stopped: "止めた",
    skipped: "前で止まったので試していない",
  }
  const notes = [outcome.reason, outcome.warning].filter((note) => note !== null)

  if (notes.length === 0) {
    return labels[outcome.status]
  }

  return `${labels[outcome.status]}: ${notes.join(" / ")}`
}
