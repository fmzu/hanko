import type { Author, HankoEvent, ReviewVerdict } from "#/event/types"
import { appendPrEvent } from "#/pr/append-pr-event"

type Props = {
  cwd: string
  prId: string
  author: Author
  verdict: ReviewVerdict
  body: string
}

/** PR にレビューを書く。判定は画面に出すだけで、承認の条件には数えない */
export async function addReview(props: Props): Promise<HankoEvent | Error> {
  const payload = { kind: "review.added" as const, verdict: props.verdict, body: props.body }

  return appendPrEvent({
    cwd: props.cwd,
    prId: props.prId,
    author: props.author,
    payload,
    canAppend: () => null,
  })
}
