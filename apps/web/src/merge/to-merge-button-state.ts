import type { MergeJob } from "@hanko/api/types"
import { isReselected } from "@/merge/is-reselected"

/** マージのボタンの見た目。running は回るアイコン、merged は「マージした」、idle はふだんの文字 */
export type MergeButtonState = "idle" | "running" | "merged"

type Props = {
  /** 頼んでいる最中か */
  pending: boolean
  /** 始めたマージ（まだ始めていなければ null）と、そのとき選んでいた PR。failed は進み具合を読めなかったか */
  started: { job: MergeJob | null; prIds: ReadonlyArray<string>; failed: boolean } | null
  /** 今選んでいる PR。始めたときと違う PR を選び直したら、前の結果は出さない */
  prIds: ReadonlyArray<string>
}

/**
 * まとめてマージの進み具合から、ボタンの見た目を決める。
 * 頼んだ全部が入ったときだけ「マージした」にする（途中で終わったマージを成功に見せない）。進み具合を読めなければ押せる形に戻す
 */
export function toMergeButtonState(props: Props): MergeButtonState {
  if (props.pending) {
    return "running"
  }

  if (props.started === null || props.started.failed) {
    return "idle"
  }

  const job = props.started.job

  if (job === null || job.status === "running") {
    return "running"
  }

  const allMerged =
    job.outcomes.length === job.prIds.length &&
    job.outcomes.every((outcome) => outcome.status === "merged")

  return allMerged && !isReselected(props.started.prIds, props.prIds) ? "merged" : "idle"
}
