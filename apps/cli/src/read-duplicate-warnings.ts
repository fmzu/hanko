import { findDuplicatePrs } from "@hanko/core/pr/find-duplicate-prs"
import { listPrs } from "@hanko/core/pr/list-prs"
import { toOneLine } from "@/output/to-one-line"

type Props = {
  cwd: string
  sourceBranch: string
  targetBranch: string
}

/**
 * 同じ元 → 入れ先の PR がもう開いていれば、注意の文にする（止めはしない。AI がやり直して重ねて出したときに気づけるように）。
 * 一覧を読めなければ注意は出さない（PR を出すこと自体は妨げない）。
 */
export async function readDuplicateWarnings(props: Props): Promise<ReadonlyArray<string>> {
  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return []
  }

  return findDuplicatePrs({ ...props, prs: listed.prs }).map((pr) =>
    toOneLine(
      `同じ ${props.sourceBranch} → ${props.targetBranch} の PR がもう開いている: ${pr.id}（やり直しなら古い方を pr close で閉じる）`,
    ),
  )
}
