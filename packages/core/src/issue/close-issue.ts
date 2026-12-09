import type { Author, HankoEvent } from "#/event/types"
import { appendIssueEvent } from "#/issue/append-issue-event"

type Props = {
  cwd: string
  issueId: string
  author: Author
}

/** Issue を閉じる。もう閉じていれば Error（同じ出来事を重ねて書かない） */
export async function closeIssue(props: Props): Promise<HankoEvent | Error> {
  const payload = { kind: "issue.closed" as const }
  const canAppend = (issue: { isClosed: boolean }) => {
    if (issue.isClosed) {
      return new Error(`Issue はもう閉じている: ${props.issueId}`)
    }

    return null
  }

  return appendIssueEvent({
    cwd: props.cwd,
    issueId: props.issueId,
    author: props.author,
    payload,
    canAppend,
  })
}
