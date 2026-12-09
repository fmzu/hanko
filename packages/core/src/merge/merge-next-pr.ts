import type { Author } from "#/event/types"
import { mergePr } from "#/merge/merge-pr"
import { toMergeOutcome } from "#/merge/to-merge-outcome"
import type { MergeOutcome } from "#/merge/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  prId: string
  /** 前の PR で止まったか。止まっていれば試さない */
  stopped: boolean
}

/** 選んだ順の次の PR をマージし、その結果を返す。前で止まっていれば試さずに「試していない」にする */
export async function mergeNextPr(props: Props): Promise<MergeOutcome> {
  if (props.stopped) {
    return toMergeOutcome(props.prId, null)
  }

  return toMergeOutcome(props.prId, await mergePr(props))
}
