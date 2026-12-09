import { getIssue } from "@hanko/core/issue/get-issue"
import type { Issue } from "@hanko/core/issue/types"

type Props = {
  cwd: string
  issueId: string | null
}

/** PR が頼まれた Issue を読む。紐づいていない・手元に無い・読めなければ null（詳細は出し続ける） */
export async function readLinkedIssue(props: Props): Promise<Issue | null> {
  if (props.issueId === null) {
    return null
  }

  const issue = await getIssue({ cwd: props.cwd, issueId: props.issueId })

  if (issue instanceof Error) {
    return null
  }

  return issue
}
