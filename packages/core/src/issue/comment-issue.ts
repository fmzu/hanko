import type { Author, HankoEvent } from "#/event/types"
import { appendIssueEvent } from "#/issue/append-issue-event"

type Props = {
  cwd: string
  issueId: string
  author: Author
  body: string
}

/** Issue にコメントを書く。閉じた Issue にも書ける（閉じた理由の補足などのため） */
export async function commentIssue(props: Props): Promise<HankoEvent | Error> {
  const payload = { kind: "comment.added" as const, body: props.body }

  return appendIssueEvent({
    cwd: props.cwd,
    issueId: props.issueId,
    author: props.author,
    payload,
    canAppend: () => null,
  })
}
