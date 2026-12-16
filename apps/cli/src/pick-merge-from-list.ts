import { formatMergeCandidate } from "@/format-merge-candidate"
import { parseMergeSelection } from "@/parse-merge-selection"
import { readMergeableCandidates } from "@/read-mergeable-candidates"
import type { MergeCandidate, Terminal } from "@/types"

type Props = {
  cwd: string
  remote: string
  terminal: Terminal
}

/**
 * 今マージできる PR を番号を付けて出し、人に入れるものを選ばせる。マージできる PR が無いとき・何も選ばれなかったときは、
 * そう端末に出して空の配列を返す。読めない番号を打たれたら Error。
 */
export async function pickMergeFromList(
  props: Props,
): Promise<ReadonlyArray<MergeCandidate> | Error> {
  const candidates = await readMergeableCandidates(props)

  if (candidates instanceof Error) {
    return candidates
  }

  if (candidates.length === 0) {
    props.terminal.write("マージできる PR は無い\n")

    return []
  }

  const lines = candidates.map(
    (candidate, index) => `  ${index + 1}. ${formatMergeCandidate(candidate)}\n`,
  )

  props.terminal.write(`マージできる PR\n${lines.join("")}`)

  const picked = parseMergeSelection(
    props.terminal.ask("入れる番号（空白区切り、全部は a）: "),
    candidates,
  )

  if (!(picked instanceof Error) && picked.length === 0) {
    props.terminal.write("何も選ばれなかったので、マージしない\n")
  }

  return picked
}
