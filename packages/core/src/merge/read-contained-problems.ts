import { isAncestor } from "#/git/is-ancestor"
import type { MergeProblem } from "#/merge/types"

type Props = {
  cwd: string
  headSha: string
  targetSha: string
}

/**
 * head がもう入れ先に入っていれば、承認できない理由を返す（入れるものが無いのに、空のマージのコミットを作らないため。
 * 外でマージされた直後で、serve がまだ記録していないときや、同じ PR を2回続けて入れようとしたとき）。
 */
export async function readContainedProblems(props: Props): Promise<ReadonlyArray<MergeProblem>> {
  const contained = await isAncestor({
    cwd: props.cwd,
    ancestor: props.headSha,
    descendant: props.targetSha,
  })

  if (contained instanceof Error) {
    return [
      {
        kind: "unknown",
        message: `head が入れ先に入っているか確かめられない: ${contained.message}`,
      },
    ]
  }

  if (contained) {
    return [{ kind: "contained", message: "head はもう入れ先に入っている（入れるものが無い）" }]
  }

  return []
}
