import { realpath } from "node:fs/promises"
import { listPrs } from "#/pr/list-prs"
import { cleanupTaskWorktree } from "#/task/cleanup-task-worktree"
import { findTaskWorktrees } from "#/task/find-task-worktrees"
import { isCleanupTarget } from "#/task/is-cleanup-target"

type Props = {
  cwd: string
  remote: string
}

/**
 * task start で作った worktree のうち、PR がマージ済みになったものを片付ける（worktree とブランチ。置き場のブランチは消さない）。
 * 閉じた PR・開いている PR の worktree と、今いる worktree には触らない。消せなかったものは、理由を知らせる文にして返す。
 */
export async function cleanupTaskWorktrees(props: Props): Promise<ReadonlyArray<string>> {
  const found = await findTaskWorktrees(props.cwd)

  if (found instanceof Error) {
    return [`task の作業場所を片付けられない: ${found.message}`]
  }

  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return [`task の作業場所を片付けられない: ${listed.message}`]
  }

  const here = await realpath(props.cwd)
  const warnings: Array<string> = []

  for (const worktree of found) {
    if (!(await isCleanupTarget({ prs: listed.prs, worktree, here }))) {
      continue
    }

    const warning = await cleanupTaskWorktree({ ...props, worktree })

    if (warning !== null) {
      warnings.push(warning)
    }
  }

  return warnings
}
