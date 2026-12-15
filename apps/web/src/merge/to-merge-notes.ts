import type { MergeJob } from "@hanko/api/types"
import { toOutcomeLabel } from "@/merge/to-outcome-label"

/**
 * 終わったまとめてマージのうち、人が知るべきことだけを文にする（止まった・試していない・結果の無い PR と、入れたあとの注意）。
 * 全部そのまま入ったときは空（ボタンの「マージした」で分かるので何も出さない）
 */
export function toMergeNotes(job: MergeJob, titles: Record<string, string>): ReadonlyArray<string> {
  const toTitle = (prId: string) => titles[prId] ?? prId.slice(0, 7)
  const outcomeNotes = job.outcomes
    .filter((outcome) => outcome.status !== "merged" || outcome.warning !== null)
    .map((outcome) => `${toTitle(outcome.prId)}: ${toOutcomeLabel(outcome)}`)
  const decided = new Set(job.outcomes.map((outcome) => outcome.prId))
  const missingNotes = job.prIds
    .filter((prId) => !decided.has(prId))
    .map((prId) => `${toTitle(prId)}: 入らなかった`)

  return [...outcomeNotes, ...missingNotes, ...job.warnings]
}
