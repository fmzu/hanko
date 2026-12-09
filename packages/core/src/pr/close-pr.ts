import type { Author, HankoEvent } from "#/event/types"
import { appendPrEvent } from "#/pr/append-pr-event"

type Props = {
  cwd: string
  prId: string
  author: Author
}

/** PR を閉じる（マージせずにやめる）。開いていなければ Error（同じ出来事を重ねない・マージ済みは閉じない） */
export async function closePr(props: Props): Promise<HankoEvent | Error> {
  return appendPrEvent({
    cwd: props.cwd,
    prId: props.prId,
    author: props.author,
    payload: { kind: "pr.closed" },
    canAppend: (pr) =>
      pr.state === "open" ? null : new Error(`PR は開いていない（${pr.state}）: ${props.prId}`),
  })
}
