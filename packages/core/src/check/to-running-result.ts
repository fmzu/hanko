import type { CheckMarks, CheckResult } from "#/check/types"

type Props = {
  prId: string
  headSha: string
  targetSha: string
  configTree: string | null
  marks: CheckMarks | null
}

/** これから流す確認の結果（running）を作る。目印を判定できなかったときは marks を null にする */
export function toRunningResult(props: Props): CheckResult {
  return {
    status: "running",
    prId: props.prId,
    headSha: props.headSha,
    targetSha: props.targetSha,
    configTree: props.configTree,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    runs: [],
    marks: props.marks,
    message: null,
  }
}
