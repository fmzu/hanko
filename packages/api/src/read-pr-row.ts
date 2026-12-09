import { readPrCheck } from "@hanko/core/check/read-pr-check"
import type { Pr } from "@hanko/core/pr/types"
import { readApprovalProblems } from "#/read-approval-problems"
import { readIssueTitle } from "#/read-issue-title"
import { toPrRow } from "#/to-pr-row"
import type { PrRow } from "#/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/** PR 1件の、一覧の行を作る。開いている PR だけ、受け取り済みの置き場の先頭で承認できるかを判定する。紐づく Issue の題名も添える */
export async function readPrRow(props: Props): Promise<PrRow> {
  const check = await readPrCheck({ cwd: props.cwd, prId: props.pr.id, headSha: props.pr.headSha })
  const checkResult = check instanceof Error ? null : check.result
  const problems = await readApprovalProblems(props)
  const issueTitle = await readIssueTitle({ cwd: props.cwd, issueId: props.pr.issueId })

  return toPrRow({ pr: props.pr, check: checkResult, problems, issueTitle })
}
