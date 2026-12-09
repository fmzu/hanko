import { readCheckProblems } from "#/merge/read-check-problems"
import { readContainedProblems } from "#/merge/read-contained-problems"
import { readConflictProblems } from "#/merge/read-conflict-problems"
import { toUnrecordedHeadProblems } from "#/merge/to-unrecorded-head-problems"
import type { Approval } from "#/merge/types"
import type { Pr } from "#/pr/types"
import { getPrHeads } from "#/serve/get-pr-heads"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/**
 * PR を今承認できるかを、受け取り済みの置き場の先頭で判定する（設計書 6.5）。条件は、開いている・
 * 置き場の head が記録済み・head がまだ入れ先に入っていない・その head で全部の確認が合格・入れ先の設定が変わっていない・
 * 入れ先と衝突しない。
 */
export async function getApproval(props: Props): Promise<Approval> {
  const base = { prId: props.pr.id, headSha: null, targetSha: null }

  if (props.pr.state !== "open") {
    const message = `PR は開いていない（${props.pr.state}）`

    return { ...base, problems: [{ kind: "closed", message }] }
  }

  const heads = await getPrHeads(props)

  if (heads instanceof Error) {
    return { ...base, problems: [{ kind: "unknown", message: heads.message }] }
  }

  const problems = [
    ...toUnrecordedHeadProblems(heads.headSha, props.pr.headSha),
    ...(await readContainedProblems({ cwd: props.cwd, ...heads })),
    ...(await readCheckProblems({ cwd: props.cwd, pr: props.pr, ...heads })),
    ...(await readConflictProblems({ cwd: props.cwd, ...heads })),
  ]

  return { ...base, ...heads, problems }
}
