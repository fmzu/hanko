import { gitText } from "#/git/git-text"
import { deleteTaskBranch } from "#/task/delete-task-branch"
import { findCleanupBlocker } from "#/task/find-cleanup-blocker"
import type { TaskWorktreeEntry } from "#/task/find-task-worktrees"

type Props = {
  cwd: string
  remote: string
  worktree: TaskWorktreeEntry
}

/**
 * マージ済みの task の worktree とブランチを消す。書きかけがあるか、置き場へ送っていないコミットがあれば
 * 消さずに理由を返す（消したら null）。強制では消さない（git が断ったら、その理由を返す）。
 */
export async function cleanupTaskWorktree(props: Props): Promise<string | null> {
  const place = `${props.worktree.branch}（${props.worktree.directory}）`
  const blocker = await findCleanupBlocker(props)

  if (blocker !== null) {
    return `マージ済みの作業場所を消さなかった（${blocker}）: ${place}`
  }

  const args = ["worktree", "remove", "--", props.worktree.directory]
  const removed = await gitText({ cwd: props.cwd, args, input: null })

  if (removed instanceof Error) {
    return `マージ済みの作業場所を消せなかった: ${place}: ${removed.message}`
  }

  const deleted = await deleteTaskBranch({ cwd: props.cwd, branch: props.worktree.branch })

  if (deleted instanceof Error) {
    return `マージ済みの作業場所を消せなかった: ${place}: ${deleted.message}`
  }

  return null
}
