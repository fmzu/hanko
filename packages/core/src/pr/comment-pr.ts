import type { Author, HankoEvent } from "#/event/types"
import { appendPrEvent } from "#/pr/append-pr-event"

type Props = {
  cwd: string
  prId: string
  author: Author
  body: string
}

/** PR にコメントを書く */
export async function commentPr(props: Props): Promise<HankoEvent | Error> {
  const payload = { kind: "comment.added" as const, body: props.body }

  return appendPrEvent({
    cwd: props.cwd,
    prId: props.prId,
    author: props.author,
    payload,
    canAppend: () => null,
  })
}
