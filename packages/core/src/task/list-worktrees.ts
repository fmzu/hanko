import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"
import { parseWorktreeList } from "#/task/parse-worktree-list"
import type { Worktree } from "#/task/parse-worktree-list"

/** このリポジトリの worktree の一覧（先頭が元のリポジトリ）。git が答えなければ GitError */
export async function listWorktrees(cwd: string): Promise<ReadonlyArray<Worktree> | GitError> {
  const args = ["worktree", "list", "--porcelain", "-z"]
  const output = await runGit({ cwd, args, input: null })

  if (output.exitCode !== 0) {
    return new GitError({ args, output })
  }

  return parseWorktreeList(output.stdout)
}
