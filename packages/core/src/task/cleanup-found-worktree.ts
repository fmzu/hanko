import type { Pr } from "#/pr/types"
import { cleanupTaskWorktree } from "#/task/cleanup-task-worktree"
import type { TaskWorktreeEntry } from "#/task/find-task-worktrees"
import { isCleanupTarget } from "#/task/is-cleanup-target"

type Props = {
  cwd: string
  remote: string
  prs: ReadonlyArray<Pr>
  worktree: TaskWorktreeEntry
  /** 今いる場所（実際の場所にそろえたもの） */
  here: string
}

/** 見つけた task の worktree 1つを、片付ける候補なら片付ける。知らせることがあればその文、無ければ null */
export async function cleanupFoundWorktree(props: Props): Promise<string | null> {
  const target = await isCleanupTarget(props)

  if (target instanceof Error) {
    return target.message
  }

  if (!target) {
    return null
  }

  return cleanupTaskWorktree(props)
}
