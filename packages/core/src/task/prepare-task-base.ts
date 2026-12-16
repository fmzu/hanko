import { checkBranchName } from "#/git/check-branch-name"
import { getCommit } from "#/git/get-commit"

type Props = {
  cwd: string
  remote: string
  target: string
}

/**
 * 入れ先の、置き場の今の先頭のコミットを返す（受け取っておいた `refs/remotes/<remote>/<入れ先>`）。
 * Issue は消せないので、task start は Issue を立てる前にこれで入れ先を確かめる。
 */
export async function prepareTaskBase(props: Props): Promise<string | Error> {
  const checked = await checkBranchName({ cwd: props.cwd, branch: props.target })

  if (checked instanceof Error) {
    return checked
  }

  const base = await getCommit({
    cwd: props.cwd,
    revision: `refs/remotes/${props.remote}/${props.target}`,
  })

  return base instanceof Error ? new Error(`入れ先のブランチが置き場に無い: ${props.target}`) : base
}
