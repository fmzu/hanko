import type { Author, HankoEvent } from "#/event/types"
import { appendPrEvent } from "#/pr/append-pr-event"

type Props = {
  cwd: string
  prId: string
  author: Author
  targetSha: string
  outside: boolean
}

/**
 * PR がマージされたことを記録する。targetSha は hanko が作ったマージのコミットか、外でマージされたときは
 * head を含んでいた入れ先の先頭。もうマージ済みなら Error（重ねて書かない）。閉じた PR でも記録する（入ったのは事実なので）。
 */
export async function recordMerge(props: Props): Promise<HankoEvent | Error> {
  return appendPrEvent({
    cwd: props.cwd,
    prId: props.prId,
    author: props.author,
    payload: { kind: "pr.merged", targetSha: props.targetSha, outside: props.outside },
    canAppend: (pr) =>
      pr.state === "merged" ? new Error(`PR はもうマージ済み: ${props.prId}`) : null,
  })
}
