import { getCommit } from "#/git/get-commit"
import type { Pr } from "#/pr/types"
import { isAllContained } from "#/serve/is-all-contained"

type Props = {
  cwd: string
  remote: string
  pr: Pr
}

/**
 * ツールの外（Sourcetree など）で、PR が入れ先に入っていないか確かめる。入っていれば入れ先の先頭を返し、まだなら null。
 * 記録された head と、置き場の元のブランチの今の先頭（消えていれば見ない）の両方が入れ先に含まれるときだけ、入ったとみなす
 * （元のブランチを入れ先まで巻き戻しただけ・受け取った ref が古いだけのときに、マージ済みと取り違えないため）。
 */
export async function findOutsideMerge(props: Props): Promise<string | null | Error> {
  const target = `refs/remotes/${props.remote}/${props.pr.targetBranch}`
  const targetSha = await getCommit({ cwd: props.cwd, revision: target })
  const sourceSha = await getCommit({
    cwd: props.cwd,
    revision: `refs/remotes/${props.remote}/${props.pr.sourceBranch}`,
  })

  if (targetSha instanceof Error) {
    return new Error(`入れ先のブランチが置き場に無い: ${props.pr.targetBranch}`)
  }

  const heads = sourceSha instanceof Error ? [props.pr.headSha] : [props.pr.headSha, sourceSha]
  const merged = await isAllContained({ cwd: props.cwd, commits: heads, targetSha })

  if (merged instanceof Error) {
    return merged
  }

  return merged ? targetSha : null
}
