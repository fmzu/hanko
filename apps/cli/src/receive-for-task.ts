import { fetchBranches } from "@hanko/core/sync/fetch-branches"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"
import { cleanupTaskWorktrees } from "@hanko/core/task/cleanup-task-worktrees"

/**
 * task start の最初にすること。置き場からブランチと記録を受け取り（入れ先の今の先頭から分けるため）、
 * マージ済みになった task の worktree を片付ける。ブランチを受け取れなければ Error。
 * 記録を受け取れないのと、片付けられなかったものは、注意にして続ける。
 */
export async function receiveForTask(
  cwd: string,
): Promise<{ remote: string; warnings: ReadonlyArray<string> } | Error> {
  const remote = await getSyncRemote(cwd)
  const fetched = await fetchBranches({ cwd, remote })

  if (fetched instanceof Error) {
    return new Error(`置き場からブランチを受け取れない: ${fetched.message}`)
  }

  const pullWarning = await pullBeforeRead(cwd)
  const cleanupWarnings = await cleanupTaskWorktrees({ cwd, remote })

  return {
    remote,
    warnings: [...(pullWarning === null ? [] : [pullWarning]), ...cleanupWarnings],
  }
}
