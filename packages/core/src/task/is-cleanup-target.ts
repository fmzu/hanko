import { realpath } from "node:fs/promises"
import type { Pr } from "#/pr/types"
import type { TaskWorktreeEntry } from "#/task/find-task-worktrees"
import { isInsideDirectory } from "#/task/is-inside-directory"
import { isMergedTaskBranch } from "#/task/is-merged-task-branch"

type Props = {
  prs: ReadonlyArray<Pr>
  worktree: TaskWorktreeEntry
  /** 今いる場所（実際の場所にそろえたもの） */
  here: string
}

/**
 * 片付ける候補か。PR がマージ済みで、今いる worktree ではないもの。
 * フォルダが手で消されていて git の管理情報だけ残っているときは、片付けずに理由を Error で返す。
 */
export async function isCleanupTarget(props: Props): Promise<boolean | Error> {
  if (!isMergedTaskBranch({ prs: props.prs, branch: props.worktree.branch })) {
    return false
  }

  const directory = await realpath(props.worktree.directory).catch(() => null)

  if (directory === null) {
    return new Error(
      `マージ済みの作業場所のフォルダが無い（git worktree prune で管理情報が消える）: ${props.worktree.directory}`,
    )
  }

  return !isInsideDirectory(props.here, directory)
}
