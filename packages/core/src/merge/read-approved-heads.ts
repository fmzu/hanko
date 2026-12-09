import type { Author } from "#/event/types"
import { getApproval } from "#/merge/get-approval"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  pr: Pr
}

/** 承認できれば、判定に使った head と入れ先の先頭を返す。承認できなければ理由を並べた Error */
export async function readApprovedHeads(
  props: Props,
): Promise<{ headSha: string; targetSha: string } | Error> {
  const approval = await getApproval(props)

  if (approval.problems.length > 0 || approval.headSha === null || approval.targetSha === null) {
    return new Error(
      `まだマージできない: ${approval.problems.map((problem) => problem.message).join(" / ")}`,
    )
  }

  return { headSha: approval.headSha, targetSha: approval.targetSha }
}
