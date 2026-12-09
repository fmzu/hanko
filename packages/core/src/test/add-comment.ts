import { appendEvent } from "#/store/append-event"
import { issueRef } from "#/issue/issue-ref"

type Props = {
  cwd: string
  issueId: string
  body: string
}

/** テスト用に、Issue にコメントを書く（コメントの CLI ができるまでの代わり） */
export async function addComment(props: Props): Promise<void> {
  const author = { name: props.cwd, email: `${props.body}@example.com` }
  const payload = { kind: "comment.added" as const, body: props.body }

  await appendEvent({
    cwd: props.cwd,
    ref: issueRef(props.issueId),
    draft: { author, at: new Date().toISOString(), payload },
  })
}
