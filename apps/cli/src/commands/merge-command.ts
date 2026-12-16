import { getAuthor } from "@hanko/core/git/get-author"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { confirmMerge } from "@/confirm-merge"
import { pickMergeCandidates } from "@/pick-merge-candidates"
import { toFailure } from "@/output/to-failure"
import { runMerge } from "@/run-merge"
import { toMergeResult } from "@/to-merge-result"
import type { CliInput, CliResult } from "@/types"

/**
 * `hanko merge [<PR の ID>...]`。人が端末で打ったときだけ、PR をまとめてマージする。
 * 標準入力と標準出力が端末でなければ何もせず断る（AI のエージェントがうっかりマージしないため。`--json` でも同じ）。
 * ID が無ければ今マージできる PR を一覧で出して選ばせる。入れる前に、必ず人が y と答えて確かめる。
 */
export async function mergeCommand(input: CliInput): Promise<CliResult> {
  const terminal = input.terminal

  if (terminal === null) {
    return toFailure(input.options, new Error("マージは人が端末で打ったときだけできる"))
  }

  const author = await getAuthor(input.cwd)

  if (author instanceof Error) {
    return toFailure(input.options, author)
  }

  const remote = await getSyncRemote(input.cwd)
  const candidates = await pickMergeCandidates({ input, terminal, remote })

  if (candidates instanceof Error) {
    return toFailure(input.options, candidates)
  }

  if (candidates.length === 0) {
    return toMergeResult(input.options, { outcomes: [], warnings: [] })
  }

  if (!confirmMerge(terminal, candidates)) {
    terminal.write("やめた\n")

    return toMergeResult(input.options, { outcomes: [], warnings: [] })
  }

  return runMerge({ input, terminal, author, remote, candidates })
}
