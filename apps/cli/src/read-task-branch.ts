import { getCurrentBranch } from "@hanko/core/git/get-current-branch"
import { hasUncommittedChanges } from "@hanko/core/git/has-uncommitted-changes"
import { readBranchConfig } from "@hanko/core/git/read-branch-config"

type TaskBranch = {
  branch: string
  issueId: string
  targetBranch: string
}

/**
 * 今いるブランチが task start で作ったものか調べ、結びついた Issue と入れ先を読む。
 * そうでなければ Error。コミットしていない変更があるときも Error（出すつもりの変更が抜けるのを防ぐ）。
 */
export async function readTaskBranch(cwd: string): Promise<TaskBranch | Error> {
  const branch = await getCurrentBranch(cwd)

  if (branch === null || branch instanceof Error) {
    return new Error("ブランチの上にいない。task start で作った worktree の中で打ってください")
  }

  const issueId = await readBranchConfig({ cwd, branch, name: "hankoIssue" })
  const targetBranch = await readBranchConfig({ cwd, branch, name: "hankoTarget" })

  if (issueId === null || targetBranch === null) {
    return new Error(`task start で作ったブランチではない: ${branch}`)
  }

  const dirty = await hasUncommittedChanges(cwd)

  if (dirty instanceof Error) {
    return dirty
  }

  if (dirty) {
    return new Error("コミットしていない変更がある。コミットしてから出してください")
  }

  return { branch, issueId, targetBranch }
}
