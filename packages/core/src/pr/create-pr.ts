import type { Author, Payload } from "#/event/types"
import { newId } from "#/id/new-id"
import { appendEvent } from "#/store/append-event"
import { prRef } from "#/pr/pr-ref"

type Props = {
  cwd: string
  author: Author
  payload: Extract<Payload, { kind: "pr.created" }>
}

/** PR の作成の出来事を書き、その ID を返す。元のブランチを置き場に送るのは呼ぶ側（openPr） */
export async function createPr(props: Props): Promise<string | Error> {
  const prId = newId()
  const appended = await appendEvent({
    cwd: props.cwd,
    ref: prRef(prId),
    draft: { author: props.author, at: new Date().toISOString(), payload: props.payload },
  })

  if (appended instanceof Error) {
    return appended
  }

  return prId
}
