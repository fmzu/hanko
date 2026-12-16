import { hasUncommittedChanges } from "#/git/has-uncommitted-changes"
import { isAncestor } from "#/git/is-ancestor"
import type { TaskWorktreeEntry } from "#/task/find-task-worktrees"

type Props = {
  cwd: string
  remote: string
  worktree: TaskWorktreeEntry
}

/**
 * worktree を消すと失われるものがあれば、その理由を返す（無ければ null）。
 * 失われるのは、書きかけの変更と、置き場の同じ名前のブランチに入っていないコミット（置き場のブランチが無い場合も含む）。
 * 調べられなかったときも、消さないほうに倒す。
 */
export async function findCleanupBlocker(props: Props): Promise<string | null> {
  const dirty = await hasUncommittedChanges(props.worktree.directory)

  if (dirty instanceof Error || dirty) {
    return "書きかけがある"
  }

  const sent = await isAncestor({
    cwd: props.cwd,
    ancestor: `refs/heads/${props.worktree.branch}`,
    descendant: `refs/remotes/${props.remote}/${props.worktree.branch}`,
  })

  return sent === true ? null : "置き場へ送っていないコミットがある"
}
