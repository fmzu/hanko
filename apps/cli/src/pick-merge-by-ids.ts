import { getPr } from "@hanko/core/pr/get-pr"
import { findEntityId } from "@/find-entity-id"
import { readMergeCandidate } from "@/read-merge-candidate"
import type { MergeCandidate } from "@/types"

type Props = {
  cwd: string
  remote: string
  /** 打たれた PR の ID（短くてもよい）。マージする順 */
  texts: ReadonlyArray<string>
}

/**
 * 打たれた ID を手元の PR に決め、指定した順に候補にする。マージできない理由があっても候補に入れる
 * （確かめで理由を見せ、マージの決まり（mergePrs）が止める）。同じ PR を2回指定したら Error。
 */
export async function pickMergeByIds(props: Props): Promise<ReadonlyArray<MergeCandidate> | Error> {
  const candidates: Array<MergeCandidate> = []

  for (const text of props.texts) {
    const prId = await findEntityId({ cwd: props.cwd, folder: "prs", text })

    if (prId instanceof Error) {
      return prId
    }

    const pr = (await getPr({ cwd: props.cwd, prId })) ?? new Error(`PR が見つからない: ${text}`)

    if (pr instanceof Error) {
      return pr
    }

    if (candidates.some((candidate) => candidate.pr.id === pr.id)) {
      return new Error(`同じ PR が2回指定されている: ${text}`)
    }

    candidates.push(await readMergeCandidate({ cwd: props.cwd, remote: props.remote, pr }))
  }

  return candidates
}
