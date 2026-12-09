import { getApproval } from "@hanko/core/merge/get-approval"
import type { MergeProblem } from "@hanko/core/merge/types"
import type { Pr } from "@hanko/core/pr/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/** 開いている PR の、承認できない理由を並べる。開いていない PR は承認を考えないので空 */
export async function readApprovalProblems(props: Props): Promise<ReadonlyArray<MergeProblem>> {
  if (props.pr.state !== "open") {
    return []
  }

  const approval = await getApproval(props)

  return approval.problems
}
