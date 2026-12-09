import type { Author } from "#/event/types"
import { closeIssue } from "#/issue/close-issue"
import { getIssue } from "#/issue/get-issue"

type Props = {
  cwd: string
  author: Author
  issueId: string | null
}

/**
 * マージした PR に紐づく Issue を閉じる。紐づいていない・手元に無い・もう閉じているときは何もしない
 * （別の PC が先に閉じていることもあるので、失敗にしない。手元に無い Issue は、受け取ったあとの見回りで閉じる）。
 */
export async function closeLinkedIssue(props: Props): Promise<true | Error> {
  if (props.issueId === null) {
    return true
  }

  const issue = await getIssue({ cwd: props.cwd, issueId: props.issueId })

  if (issue instanceof Error) {
    return issue
  }

  if (issue === null || issue.isClosed) {
    return true
  }

  const closed = await closeIssue({ cwd: props.cwd, issueId: props.issueId, author: props.author })

  return closed instanceof Error ? closed : true
}
