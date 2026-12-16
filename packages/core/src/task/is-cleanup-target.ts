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

/** 片付ける候補か。PR がマージ済みで、今いる worktree ではないもの */
export async function isCleanupTarget(props: Props): Promise<boolean> {
  if (!isMergedTaskBranch({ prs: props.prs, branch: props.worktree.branch })) {
    return false
  }

  return !isInsideDirectory(props.here, await realpath(props.worktree.directory))
}
