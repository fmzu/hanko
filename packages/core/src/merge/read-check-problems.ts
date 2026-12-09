import { isCheckStale } from "#/check/is-check-stale"
import { readPrCheck } from "#/check/read-pr-check"
import { toCheckProblems } from "#/merge/to-check-problems"
import type { MergeProblem } from "#/merge/types"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  pr: Pr
  headSha: string
  targetSha: string
}

/** head の確認の結果を読み、承認できない理由を返す（toCheckProblems）。設定が変わったかは、判定に使う入れ先（targetSha）で見る */
export async function readCheckProblems(props: Props): Promise<ReadonlyArray<MergeProblem>> {
  const check = await readPrCheck({ cwd: props.cwd, prId: props.pr.id, headSha: props.headSha })

  if (check instanceof Error) {
    return [{ kind: "unknown", message: `確認の結果を読めない: ${check.message}` }]
  }

  if (check.result === null) {
    return toCheckProblems(null, false)
  }

  const stale = await isCheckStale({ ...props, result: check.result })

  if (stale instanceof Error) {
    return [{ kind: "unknown", message: `確認の設定が変わったか確かめられない: ${stale.message}` }]
  }

  return toCheckProblems(check.result, stale)
}
