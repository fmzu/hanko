import { listPrs } from "@hanko/core/pr/list-prs"
import { readMergeCandidate } from "@/read-merge-candidate"
import type { MergeCandidate } from "@/types"

type Props = {
  cwd: string
  remote: string
}

/** 開いている PR のうち、今マージできるもの（承認できない理由が無いもの）を、一覧の順に返す */
export async function readMergeableCandidates(
  props: Props,
): Promise<ReadonlyArray<MergeCandidate> | Error> {
  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return listed
  }

  const candidates: Array<MergeCandidate> = []

  for (const pr of listed.prs.filter((item) => item.state === "open")) {
    const candidate = await readMergeCandidate({ ...props, pr })

    if (candidate.problems.length === 0) {
      candidates.push(candidate)
    }
  }

  return candidates
}
