import { isCheckStale } from "@hanko/core/check/is-check-stale"
import type { PrCheck } from "@hanko/core/check/types"
import { getCommit } from "@hanko/core/git/get-commit"
import type { Pr } from "@hanko/core/pr/types"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"

/**
 * 確認の結果を流したあとで入れ先の `.hanko/` が変わっていれば、古い結果だと知らせる注意の文を返す。
 * 確かめられないとき（入れ先をまだ受け取っていないなど）は何も出さない（結果の表示を妨げない）。
 */
export async function readStaleWarnings(
  cwd: string,
  pr: Pr,
  check: PrCheck,
): Promise<ReadonlyArray<string>> {
  if (check.result === null) {
    return []
  }

  const remote = await getSyncRemote(cwd)
  const targetSha = await getCommit({ cwd, revision: `refs/remotes/${remote}/${pr.targetBranch}` })

  if (targetSha instanceof Error) {
    return []
  }

  const stale = await isCheckStale({ cwd, targetSha, result: check.result })

  if (stale !== true) {
    return []
  }

  return ["入れ先の確認の設定（.hanko/）が変わったので、この確認の結果は古い。次の見回りで流し直す"]
}
