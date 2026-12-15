import type { MergeJob } from "@hanko/api/types"

/** マージのボタンの見た目。running は回るアイコン、merged は「マージした」、idle はふだんの文字 */
export type MergeButtonState = "idle" | "running" | "merged"

type Props = {
  /** 頼んでいる最中か */
  pending: boolean
  /** 始めたマージ（まだ始めていなければ null）と、そのとき選んでいた PR */
  started: { job: MergeJob | null; prIds: ReadonlyArray<string> } | null
  /** 今選んでいる PR。始めたときと違う PR を選び直したら、前の結果は出さない */
  prIds: ReadonlyArray<string>
}

/** まとめてマージの進み具合から、ボタンの見た目を決める。止まった PR があれば「マージした」にしない */
export function toMergeButtonState(props: Props): MergeButtonState {
  if (props.pending) {
    return "running"
  }

  if (props.started === null) {
    return "idle"
  }

  if (props.started.job === null || props.started.job.status === "running") {
    return "running"
  }

  const reselected = props.prIds.length > 0 && props.prIds.join() !== props.started.prIds.join()
  const allMerged = props.started.job.outcomes.every((outcome) => outcome.status === "merged")

  return allMerged && !reselected ? "merged" : "idle"
}
