import type { Author } from "@hanko/core/event/types"
import { mergePrs } from "@hanko/core/merge/merge-prs"
import type { MergeReport } from "@hanko/core/merge/types"
import { formatMergeOutcome } from "@/format-merge-outcome"
import type { MergeCandidate, Terminal } from "@/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  terminal: Terminal
  candidates: ReadonlyArray<MergeCandidate>
}

/** 選んだ PR を、画面のまとめてマージと同じ決まり（mergePrs）で選んだ順にマージし、1件決まるたびに端末へ出す */
export async function mergeSelectedPrs(props: Props): Promise<MergeReport> {
  const shortIds = new Map(
    props.candidates.map((candidate) => [candidate.pr.id, candidate.shortId]),
  )

  return mergePrs({
    cwd: props.cwd,
    remote: props.remote,
    author: props.author,
    prIds: props.candidates.map((candidate) => candidate.pr.id),
    onOutcome: (outcome) =>
      props.terminal.write(formatMergeOutcome(outcome, shortIds.get(outcome.prId) ?? outcome.prId)),
  })
}
