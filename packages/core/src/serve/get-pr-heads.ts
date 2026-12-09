import { getCommit } from "#/git/get-commit"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/**
 * PR の元と入れ先の、置き場での今の先頭（受け取ったもの）。手元のブランチは見ない
 * （確認を流す PC と PR を出した PC が違っても、同じものを見るため）。どちらかが無ければ Error。
 */
export async function getPrHeads(
  props: Props,
): Promise<{ headSha: string; targetSha: string } | Error> {
  const headSha = await getCommit({
    cwd: props.cwd,
    revision: `refs/remotes/${props.remote}/${props.pr.sourceBranch}`,
  })

  if (headSha instanceof Error) {
    return new Error(`元のブランチが置き場に無い: ${props.pr.sourceBranch}`)
  }

  const targetSha = await getCommit({
    cwd: props.cwd,
    revision: `refs/remotes/${props.remote}/${props.pr.targetBranch}`,
  })

  if (targetSha instanceof Error) {
    return new Error(`入れ先のブランチが置き場に無い: ${props.pr.targetBranch}`)
  }

  return { headSha, targetSha }
}
