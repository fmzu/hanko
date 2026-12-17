import { getApproval } from "@hanko/core/merge/get-approval"
import type { Pr } from "@hanko/core/pr/types"
import { getShortId } from "@/get-short-id"
import type { MergeCandidate } from "@/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/** PR を今マージできるかを判定し、短い ID と合わせて候補にする（判定は画面のマージと同じ getApproval） */
export async function readMergeCandidate(props: Props): Promise<MergeCandidate> {
  const approval = await getApproval(props)
  const shortId = await getShortId({ cwd: props.cwd, folder: "prs", id: props.pr.id })

  return { pr: props.pr, shortId, problems: approval.problems }
}
