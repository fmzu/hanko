import type { MergeJob } from "@hanko/api/types"
import { toOutcomeLabel } from "@/merge/to-outcome-label"

/**
 * 終わったまとめてマージのうち、人が知るべきことだけを文にする（止まった・試していない PR と、入れたあとの注意）。
 * 全部そのまま入ったときは空（ボタンの「マージした」で分かるので何も出さない）
 */
export function toMergeNotes(job: MergeJob, titles: Record<string, string>): ReadonlyArray<string> {
  const outcomeNotes = job.outcomes
    .filter((outcome) => outcome.status !== "merged" || outcome.warning !== null)
    .map(
      (outcome) =>
        `${titles[outcome.prId] ?? outcome.prId.slice(0, 7)}: ${toOutcomeLabel(outcome)}`,
    )

  return [...outcomeNotes, ...job.warnings]
}
