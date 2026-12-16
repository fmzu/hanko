import { pickMergeByIds } from "@/pick-merge-by-ids"
import { pickMergeFromList } from "@/pick-merge-from-list"
import { receiveForMerge } from "@/receive-for-merge"
import type { CliInput, MergeCandidate, Terminal } from "@/types"

type Props = {
  input: CliInput
  terminal: Terminal
  remote: string
}

/**
 * マージする PR を決める。ID の指定があればその順、なければ今マージできるものの一覧から人に選ばせる。
 * 先に置き場から受け取る（受け取れなかったことは注意として端末に出して続ける）。空の配列は、マージするものが無いこと。
 */
export async function pickMergeCandidates(
  props: Props,
): Promise<ReadonlyArray<MergeCandidate> | Error> {
  const cwd = props.input.cwd
  const warnings = await receiveForMerge({ cwd, remote: props.remote })

  for (const warning of warnings) {
    props.terminal.write(`注意: ${warning}\n`)
  }

  if (props.input.positionals.length > 0) {
    return pickMergeByIds({ cwd, remote: props.remote, texts: props.input.positionals })
  }

  return pickMergeFromList({ cwd, remote: props.remote, terminal: props.terminal })
}
