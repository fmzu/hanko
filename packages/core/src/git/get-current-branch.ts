import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"

/**
 * 今いるブランチの名前。ブランチの上にいない（detached HEAD）なら null。
 * `--short` は同じ名前のタグがあると `heads/main` のように読みかえるので使わず、`refs/heads/` を自分で外す。
 */
export async function getCurrentBranch(cwd: string): Promise<string | null | GitError> {
  const args = ["symbolic-ref", "--quiet", "HEAD"]
  const output = await runGit({ cwd, args, input: null })
  const ref = output.stdout.trim()

  if (output.exitCode !== 0 && output.exitCode !== 1) {
    return new GitError({ args, output })
  }

  return output.exitCode === 0 && ref.startsWith("refs/heads/")
    ? ref.slice("refs/heads/".length)
    : null
}
