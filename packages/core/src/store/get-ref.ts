import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"

type Props = {
  cwd: string
  ref: string
}

/**
 * ref が指すコミットを返す。ref がまだ無ければ null。
 * git リポジトリでないなど、それ以外の失敗は「無い」と区別して GitError にする。
 */
export async function getRef(props: Props): Promise<string | null | GitError> {
  const args = ["rev-parse", "--verify", "--quiet", `${props.ref}^{commit}`]
  const output = await runGit({ cwd: props.cwd, args, input: null })

  if (output.exitCode === 1) {
    return null
  }

  if (output.exitCode !== 0) {
    return new GitError({ args, output })
  }

  return output.stdout.trim()
}
