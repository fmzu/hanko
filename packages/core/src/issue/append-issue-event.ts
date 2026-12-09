import type { Author, Payload } from "#/event/types"
import type { HankoEvent } from "#/event/types"
import { appendEvent } from "#/store/append-event"
import { getIssue } from "#/issue/get-issue"
import { issueRef } from "#/issue/issue-ref"
import type { Issue } from "#/issue/types"

type Props = {
  cwd: string
  issueId: string
  author: Author
  payload: Payload
  canAppend: (issue: Issue) => Error | null
}

/**
 * 今ある Issue に出来事を1つ足す。Issue が無い・読めないときは書かない
 * （作成の無い ref を作ると、二度と読めない Issue になるため）。
 * canAppend で、今の状態に対して書いてよいかを呼ぶ側が決める（閉じた Issue を閉じない、など）。
 */
export async function appendIssueEvent(props: Props): Promise<HankoEvent | Error> {
  const issue = await getIssue({ cwd: props.cwd, issueId: props.issueId })

  if (issue === null || issue instanceof Error) {
    return issue ?? new Error(`Issue が見つからない: ${props.issueId}`)
  }

  const refused = props.canAppend(issue)

  if (refused !== null) {
    return refused
  }

  return appendEvent({
    cwd: props.cwd,
    ref: issueRef(props.issueId),
    draft: { author: props.author, at: new Date().toISOString(), payload: props.payload },
  })
}
