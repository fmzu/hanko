import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"
import { getRef } from "#/store/get-ref"

type Props = {
  cwd: string
  ref: string
  commit: string
  parent: string | null
}

/**
 * ref が今も parent を指しているときだけ、commit へ進める。
 * 進めたら true、他の書き込みで ref が動いていたら false（やり直せばよい）、
 * ref が動いていないのに失敗したら GitError（ロックが残っている、書けないなど、やり直しても直らない）。
 */
export async function advanceRef(props: Props): Promise<boolean | GitError> {
  const args = ["update-ref", props.ref, props.commit, props.parent ?? ""]
  const output = await runGit({ cwd: props.cwd, args, input: null })

  if (output.exitCode === 0) {
    return true
  }

  const current = await getRef(props)

  if (current instanceof GitError || current !== props.parent) {
    return current instanceof GitError ? current : false
  }

  return new GitError({ args, output })
}
