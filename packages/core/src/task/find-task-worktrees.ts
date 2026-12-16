import { readBranchConfig } from "#/git/read-branch-config"
import { listWorktrees } from "#/task/list-worktrees"

/** task start で作った worktree の場所とブランチ */
export type TaskWorktreeEntry = {
  directory: string
  branch: string
}

/** worktree のうち、ブランチに hankoIssue の設定があるもの（元のリポジトリは除く）。一覧が読めなければ Error */
export async function findTaskWorktrees(
  cwd: string,
): Promise<ReadonlyArray<TaskWorktreeEntry> | Error> {
  const worktrees = await listWorktrees(cwd)

  if (worktrees instanceof Error) {
    return worktrees
  }

  const found: Array<TaskWorktreeEntry> = []

  for (const worktree of worktrees.slice(1)) {
    const issueId =
      worktree.branch === null
        ? null
        : await readBranchConfig({ cwd, branch: worktree.branch, name: "hankoIssue" })

    if (worktree.branch !== null && issueId !== null) {
      found.push({ directory: worktree.directory, branch: worktree.branch })
    }
  }

  return found
}
