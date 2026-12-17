import { checkBranchName } from "#/git/check-branch-name"
import { listWorktrees } from "#/task/list-worktrees"
import { toTaskWorktreeDirectory } from "#/task/to-task-worktree-directory"

type Props = {
  cwd: string
  shortId: string
}

/** task の作業場所。ブランチと、そのブランチを checkout した worktree の絶対パス */
export type TaskWorktree = {
  branch: string
  directory: string
}

/** Issue の短い ID から、作るブランチの名前（`task/<短い ID>`）と worktree の場所を決める。ブランチの名前が正しくなければ Error */
export async function planTaskWorktree(props: Props): Promise<TaskWorktree | Error> {
  const branch = `task/${props.shortId}`
  const checked = await checkBranchName({ cwd: props.cwd, branch })
  const worktrees = await listWorktrees(props.cwd)

  if (checked instanceof Error) {
    return checked
  }

  if (worktrees instanceof Error) {
    return worktrees
  }

  const mainDirectory = worktrees[0]?.directory ?? props.cwd

  return {
    branch,
    directory: toTaskWorktreeDirectory({ mainDirectory, shortId: props.shortId }),
  }
}
