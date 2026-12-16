import { listPrs } from "#/pr/list-prs"
import { cleanupTaskWorktree } from "#/task/cleanup-task-worktree"
import { findTaskWorktrees } from "#/task/find-task-worktrees"
import { isMergedTaskBranch } from "#/task/is-merged-task-branch"

type Props = {
  cwd: string
  remote: string
}

/**
 * task start で作った worktree のうち、PR がマージ済みになったものを片付ける（worktree とブランチ。置き場のブランチは消さない）。
 * 閉じた PR・開いている PR の worktree には触らない。消せなかったものは、理由を知らせる文にして返す。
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

  const warnings: Array<string> = []

  for (const worktree of found) {
    if (!isMergedTaskBranch({ prs: listed.prs, branch: worktree.branch })) {
      continue
    }

    const warning = await cleanupTaskWorktree({ ...props, worktree })

    if (warning !== null) {
      warnings.push(warning)
    }
  }

  return warnings
}
