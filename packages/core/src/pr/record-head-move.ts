import type { Author, HankoEvent } from "#/event/types"
import { appendPrEvent } from "#/pr/append-pr-event"
import { getPr } from "#/pr/get-pr"

type Props = {
  cwd: string
  prId: string
  author: Author
  headSha: string
}

/**
 * 元のブランチの先頭が動いたことを PR に記録する（serve が見つけて呼ぶ。履歴に残すため）。
 * 記録済みの head と同じなら書かずに null を返す（同じ出来事を重ねない）。
 */
export async function recordHeadMove(props: Props): Promise<HankoEvent | null | Error> {
  const pr =
    (await getPr({ cwd: props.cwd, prId: props.prId })) ??
    new Error(`PR が見つからない: ${props.prId}`)

  if (pr instanceof Error) {
    return pr
  }

  if (pr.headSha === props.headSha) {
    return null
  }

  return appendPrEvent({
    cwd: props.cwd,
    prId: props.prId,
    author: props.author,
    payload: { kind: "pr.head_moved", headSha: props.headSha },
    canAppend: () => null,
  })
}
