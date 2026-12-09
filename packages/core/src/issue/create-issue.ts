import type { Author } from "#/event/types"
import { newId } from "#/id/new-id"
import { appendEvent } from "#/store/append-event"
import { issueRef } from "#/issue/issue-ref"

type Props = {
  cwd: string
  author: Author
  title: string
  body: string
}

/** Issue を新しく作り、その ID を返す */
export async function createIssue(props: Props): Promise<string | Error> {
  const issueId = newId()
  const payload = { kind: "issue.created" as const, title: props.title, body: props.body }
  const appended = await appendEvent({
    cwd: props.cwd,
    ref: issueRef(issueId),
    draft: { author: props.author, at: new Date().toISOString(), payload },
  })

  if (appended instanceof Error) {
    return appended
  }

  return issueId
}
