import type { CheckResult } from "@hanko/core/check/types"
import type { MergeProblem } from "@hanko/core/merge/types"
import type { Pr } from "@hanko/core/pr/types"
import type { PrRow } from "#/types"

type Props = {
  pr: Pr
  check: CheckResult | null
  problems: ReadonlyArray<MergeProblem>
  /** 紐づく Issue の題名。紐づいていない・読めなければ null */
  issueTitle: string | null
}

/** 承認待ちの一覧の1行にする。approvable は承認できない理由が1つも無いとき */
export function toPrRow(props: Props): PrRow {
  return {
    id: props.pr.id,
    title: props.pr.title,
    state: props.pr.state,
    sourceBranch: props.pr.sourceBranch,
    targetBranch: props.pr.targetBranch,
    issueId: props.pr.issueId,
    issueTitle: props.issueTitle,
    updatedAt: props.pr.updatedAt,
    headSha: props.pr.headSha,
    check: props.check,
    problems: props.problems,
    approvable: props.pr.state === "open" && props.problems.length === 0,
  }
}
