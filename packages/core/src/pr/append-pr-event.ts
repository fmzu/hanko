import type { Author, HankoEvent, Payload } from "#/event/types"
import { appendEvent } from "#/store/append-event"
import { getPr } from "#/pr/get-pr"
import { prRef } from "#/pr/pr-ref"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  prId: string
  author: Author
  payload: Payload
  canAppend: (pr: Pr) => Error | null
}

/**
 * 今ある PR に出来事を1つ足す。PR が無い・読めないときは書かない
 * （作成の無い ref を作ると、二度と読めない PR になるため）。
 * canAppend で、今の状態に対して書いてよいかを呼ぶ側が決める。
 */
export async function appendPrEvent(props: Props): Promise<HankoEvent | Error> {
  const pr =
    (await getPr({ cwd: props.cwd, prId: props.prId })) ??
    new Error(`PR が見つからない: ${props.prId}`)

  if (pr instanceof Error) {
    return pr
  }

  const refused = props.canAppend(pr)

  if (refused !== null) {
    return refused
  }

  return appendEvent({
    cwd: props.cwd,
    ref: prRef(props.prId),
    draft: { author: props.author, at: new Date().toISOString(), payload: props.payload },
  })
}
